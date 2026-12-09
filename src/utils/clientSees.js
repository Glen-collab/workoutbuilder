// What the app will show for one exercise, from the app's own rules (Glen, 2026-12-08: "then the
// trainer can see what it will say in the app"). The rules are bundled from WorkoutTracker by
// scripts/update-rules.sh, so the builder, the app and the website can't drift apart.
import { counts, prepare } from '../shared/appRules';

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

const n = (v) => Math.round(v).toLocaleString('en-US');

/** What it adds to the day's tonnage, done as written, from the app's own counter (Glen, 2026-12-09).
 * Null when it counts nothing and isn't meant to (a stretch, a carry with no weight). */
export function countsAs(exercise, blockType, maxes) {
  if (!exercise?.name) return null;
  try {
    const c = JSON.parse(counts(JSON.stringify({ exercise, blockType: blockType || 'straight-set', maxes: maxes || {} })));
    if (c.bodyPct) return `Counts ${c.bodyPct}% of the client's body weight on each rep.`;
    if (!c.lbs) return /^(bw|bwt|bw\.|body ?weight|body ?wt\.?)$/i.test(String(exercise.weight || '').trim())
      ? 'Counts nothing toward tonnage. Give it a % of body weight to count it.' : null;
    const each = c.weight * c.reps * c.factor;
    if (c.weight && each * c.sets === c.lbs) {
      const formula = `${n(c.weight)} × ${c.reps}${c.factor > 1 ? ` × ${c.factor}` : ''}`;
      return c.sets > 1 ? `Counts as ${formula} = ${n(each)} lbs a set, ${n(c.lbs)} lbs in all.` : `Counts as ${formula} = ${n(c.lbs)} lbs.`;
    }
    return `Counts as ${n(c.lbs)} lbs${exercise.isPercentageBased ? " at the program's maxes" : ''}.`;
  } catch {
    return null;
  }
}
