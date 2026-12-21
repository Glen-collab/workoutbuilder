// The Volume page (Glen, 2026-12-21: "Let's count it like you suggested").
//
// Each planned exercise is counted by the app's own rules (shared/appRules `volume`, from
// WorkoutTracker src/rules/metrics.js plannedVolume), so the builder, app and website agree:
//   * pounds only from the weight or % the coach wrote (two dumbbells count as both);
//   * warm-up, mobility and cool-down blocks are left out;
//   * body-weight work (and anything with no weight written) counts as reps, not pounds:
//     the builder has no body weight to turn the coach's % into pounds;
//   * cardio is its own time, distance and written calories, never pounds;
//   * holds, stretches and carries for time or distance aren't counted: listed instead.
// Pounds are split compound (barbell + Push/Pull/Squat/Hinge/Hip) and auxiliary (the rest), real
// pounds, no coefficient.

import { exerciseCategories } from '../data/exerciseLibrary';
import { volume } from '../shared/appRules';

const COMPOUND_MOVEMENTS = new Set(['Push', 'Pull', 'Squat', 'Hinge', 'Hip']);

let _exerciseMetaCache = null;
function getExerciseMetaMap() {
  if (_exerciseMetaCache) return _exerciseMetaCache;
  _exerciseMetaCache = {};
  for (const cat of Object.values(exerciseCategories)) {
    for (const sub of Object.values(cat.subcategories || {})) {
      for (const ex of (sub.exercises || [])) {
        if (!ex.name) continue;
        _exerciseMetaCache[ex.name.toLowerCase()] = {
          movement: ex.movement || [],
          equipment: ex.equipment || [],
        };
      }
    }
  }
  return _exerciseMetaCache;
}

export function classifyCnsBucket(exerciseOrName) {
  if (!exerciseOrName) return 'auxiliary';
  const ex = typeof exerciseOrName === 'object' ? exerciseOrName : null;
  const name = ex ? (ex.name || '') : String(exerciseOrName);

  if (ex?.cnsBucket === 'compound' || ex?.cnsBucket === 'auxiliary') return ex.cnsBucket;

  const meta = getExerciseMetaMap()[name.toLowerCase()] || {};
  const eq = (ex?.equipment && ex.equipment.length ? ex.equipment : meta.equipment) || [];
  const mv = (ex?.movement  && ex.movement.length  ? ex.movement  : meta.movement) || [];

  const isBarbell = eq.some((e) => /barbell/i.test(e));
  const isCompoundMovement = mv.some((m) => COMPOUND_MOVEMENTS.has(m));

  return isBarbell && isCompoundMovement ? 'compound' : 'auxiliary';
}

const blank = () => ({ compound: 0, auxiliary: 0, lifting: 0, reps: 0, cardioMin: 0, cardioMeters: 0, cardioCal: 0,
  notCounted: [], noWeight: [] });

function addOnce(list, name) { if (name && !list.includes(name)) list.push(name); }

export function volumeForDay(blocks, maxes) {
  const r = blank();
  let entries = [];
  try { entries = JSON.parse(volume(JSON.stringify({ blocks: blocks || [], maxes: maxes || {} }))); } catch { return r; }
  const byName = {};
  for (const b of (blocks || [])) for (const ex of (b.exercises || [])) if (ex?.name && !byName[ex.name]) byName[ex.name] = ex;
  for (const e of entries) {
    if (e.easy) continue;
    if (e.lifted > 0) {
      if (classifyCnsBucket(byName[e.name] || e.name) === 'compound') r.compound += e.lifted;
      else r.auxiliary += e.lifted;
    } else if (e.reps > 0) {
      r.reps += e.reps;
      const ex = byName[e.name] || {};
      if (!e.body_pct && !/^\s*(bw|bwt|body ?weight)\s*$/i.test(String(ex.weight || '')) && ex.baseMax !== 'bodyweight') addOnce(r.noWeight, e.name);
    } else if (e.cardio && (e.cardio_sec || e.meters || e.calories)) {
      r.cardioMin += e.cardio_sec / 60; r.cardioMeters += e.meters; r.cardioCal += e.calories;
    } else {
      addOnce(r.notCounted, e.name);
    }
  }
  r.lifting = r.compound + r.auxiliary;
  return r;
}

export function volumeForProgram(allWorkouts, totalWeeks, daysPerWeek, maxes) {
  const rows = [];
  for (let w = 1; w <= totalWeeks; w++) {
    const wk = blank();
    for (let d = 1; d <= daysPerWeek; d++) {
      const blocks = allWorkouts[`${w}-${d}`];
      if (!blocks) continue;
      const r = volumeForDay(blocks, maxes);
      for (const k of ['compound', 'auxiliary', 'lifting', 'reps', 'cardioMin', 'cardioMeters', 'cardioCal']) wk[k] += r[k];
      r.notCounted.forEach((n) => addOnce(wk.notCounted, n));
      r.noWeight.forEach((n) => addOnce(wk.noWeight, n));
    }
    for (const k of ['compound', 'auxiliary', 'lifting', 'reps', 'cardioMin', 'cardioMeters', 'cardioCal']) wk[k] = Math.round(wk[k]);
    rows.push({ week: w, ...wk });
  }
  return rows;
}
