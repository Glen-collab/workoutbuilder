import { isHold } from './exerciseFacts';
import { getExerciseDefaults } from '../data/exerciseDefaults';

// Things in a program that would make its totals wrong. Only clear mistakes, in plain words.
const has = (v) => v != null && String(v).trim() !== '';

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
