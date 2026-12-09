// What the app will show for one exercise, from the app's own rules (Glen, 2026-12-08: "then the
// trainer can see what it will say in the app"). The rules are bundled from WorkoutTracker by
// scripts/update-rules.sh, so the builder, the app and the website can't drift apart.
import { prepare } from '../shared/appRules';

const BOX = { weight: 'weight', reps: 'reps', duration: 'time', sprintTime: 'time', distance: 'distance',
  calories: 'calories', custom_name: 'what they did', sets: 'sets', interval: 'intervals' };

function list(words) {
  if (words.length < 2) return words[0] || '';
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

/** { target, boxes, notes } in plain words, or null if the rules can't read it (never a guess). */
export function clientSees(exercise, blockType, maxes) {
  if (!exercise?.name) return null;
  try {
    const input = { program: { allWorkouts: { '1-1': [{ type: blockType || 'straight-set', exercises: [exercise] }] }, mainMaxes: maxes || {} },
      week: 1, day: 1, maxes: maxes || {} };
    const e = JSON.parse(prepare(JSON.stringify(input)))?.[0]?.exercises?.[0];
    if (!e) return null;
    const rows = e.rows || [];
    const word = (f) => (f.name === 'weight' && /band/i.test(String(exercise.weight || '')) ? 'band' : BOX[f.name] || f.name);
    const names = [...new Set(rows.flatMap((r) => (r.fields || []).map(word)))];
    const perSet = rows.length > 1 && rows.every((r) => /^(Set|Sprint) \d+$/.test(r.label));
    const boxes = !names.length ? 'They check it off when it\'s done.'
      : exercise.isUserDefined ? `They write in ${list(names)}.`
      : perSet ? `Each set: ${list(names)}.` : `Boxes: ${list(names)}.`;
    return { target: e.target || '', boxes, notes: (e.notes || '').split('\n').filter(Boolean) };
  } catch {
    return null;
  }
}
