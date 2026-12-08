// The builder's "Client sees" line runs the app's own rules (Glen, 2026-12-08).
import { clientSees } from '../src/utils/clientSees.js';
let bad = 0; const check = (l, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); console.log((ok ? 'PASS ' : 'FAIL ') + l + (ok ? '' : `\n   got  ${JSON.stringify(got)}\n   want ${JSON.stringify(want)}`)); bad += ok ? 0 : 1; };
check('band press: reps each set, the band named',
  clientSees({ name: 'Band Shoulder Press Standing', setsCount: '3', reps: '20', weight: 'red band' }, 'superset'),
  { target: '3 sets of 20, weight: red band', boxes: 'Each set: band and reps.' });
check('cable chop: 15 each at 135 lbs',
  clientSees({ name: 'Standing Cable Lateral Chop', setsCount: '3', reps: '15', qualifier: 'each', weight: '135' }, 'superset'),
  { target: '3 sets of 15 each, weight: 135 lbs', boxes: 'Each set: weight and reps.' });
check('body weight: reps only',
  clientSees({ name: 'Reverse Lunge (Bodyweight)', setsCount: '3', reps: '10', qualifier: 'each leg', weight: 'BWT' }, 'superset'),
  { target: '3 sets of 10 each leg, body weight', boxes: 'Each set: reps.' });
check('a hold: time each set, weight when loaded',
  clientSees({ name: 'Waiter Hold Opposite Knee Up Balance', setsCount: '3', duration: '30', durationUnit: 'sec', weight: '3' }, 'superset').boxes,
  'Each set: weight and time.');
check('bike for calories: time each set',
  clientSees({ name: 'Assault Bike', setsCount: '3', calories: '5' }, 'conditioning').boxes, 'Each set: time.');
check('a warm-up: checked off',
  clientSees({ name: 'Walking Knee Hugs', reps: '10', qualifier: 'each leg' }, 'warmup'),
  { target: '10 reps each leg', boxes: 'They check it off when it\'s done.' });
check('choose your own cardio: they write it in',
  clientSees({ name: 'Choose Your Own Cardio', isUserDefined: true, userDefinedKind: 'cardio' }, 'conditioning').boxes,
  'They write in what they did, time, distance and intervals.');
check('no exercise yet: nothing shown', clientSees({}, 'superset'), null);
console.log(bad + ' failed');
