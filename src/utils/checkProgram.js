import { isHold } from './exerciseFacts';
import { getExerciseDefaults } from '../data/exerciseDefaults';

// Things in a program that would make its totals wrong. Only clear mistakes, in plain words.
const has = (v) => v != null && String(v).trim() !== '';
// Cardio machines by whole word ("Crunch" has "run" in it), as the app reads them.
const CARDIO = /\b(bike|airdyne|assault|echo|ski|skierg|cycl\w*|spin\w*|rower|rowing|erg|run|running|treadmill|jog\w*|swim\w*|elliptical|stair ?(climber|master|mill))\b/i;
const digits = (v) => String(v ?? '').match(/\d+/)?.[0] || '';

export function exerciseProblem(ex, type) {
  if (!ex?.name || ex.isUserDefined || ['theme', 'warmup', 'mobility', 'cooldown'].includes(type)) return '';
  const strength = ['straight-set', 'superset', 'triset'].includes(type);
  const perSet = ex.isPercentageBased && Array.isArray(ex.sets) && ex.sets.length > 0;
  const reps = has(ex.reps) || (perSet && ex.sets.some((s) => has(s?.reps)));
  const timed = has(ex.duration) || has(ex.distance);
  const usual = getExerciseDefaults(ex.name);
  if (reps && !timed && (isHold(ex.name) || ((usual.duration || usual.distance) && !usual.reps && strength))) return 'has reps, but is usually done for time or distance';
  if (reps && timed && strength) return 'has both reps and a time or distance';
  if (ex.distanceUnit === 'mi' && parseFloat(ex.distance) >= 100) return `says ${ex.distance} miles`;
  // Glen, 2026-12-08: the goal is what's filled in, and the app asks for the other thing. With
  // nothing filled in, it can't know whether to ask for a time, calories or distance.
  if (CARDIO.test(ex.name) && !has(ex.calories) && !has(ex.duration) && !has(ex.distance) && !has(ex.reps) && !ex.sprintDistance)
    return 'is cardio with no calories, time or distance, so the app can\'t tell what to ask for';
  // A plain rep count with a leftover set-by-set list under it: the app shows one, the log took the other.
  if (!ex.isPercentageBased && has(ex.reps) && Array.isArray(ex.sets)) {
    const other = ex.sets.map((x) => digits(x?.reps)).filter((r) => r && r !== digits(ex.reps));
    if (other.length) return `says ${digits(ex.reps)} reps, but still has an old set list (${ex.sets.map((x) => digits(x?.reps)).filter(Boolean).join('-')}) under it`;
  }
  if (ex.isPercentageBased && !perSet && !ex.percentages?.length && !reps && !timed) return 'has no sets or reps';
  return '';
}

/** One line per exercise and problem, with every week and day it shows up. */
export function checkProgram(allWorkouts) {
  const found = new Map();
  for (const [key, blocks] of Object.entries(allWorkouts || {})) {
    for (const block of blocks || []) {
      for (const ex of block.exercises || []) {
        const problem = exerciseProblem(ex, block.type);
        if (!problem) continue;
        const id = `${ex.name} ${problem}`;
        if (!found.has(id)) found.set(id, { name: ex.name, problem, days: new Set() });
        found.get(id).days.add(key);
      }
    }
  }
  const order = (k) => k.split('-').reduce((a, n) => a * 100 + Number(n), 0);
  return [...found.values()].map((f) => ({ ...f, days: [...f.days].sort((a, b) => order(a) - order(b)) })).sort((a, b) => order(a.days[0]) - order(b.days[0]));
}
