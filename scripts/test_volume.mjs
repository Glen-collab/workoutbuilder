// Volume page checks (Glen, 2026-12-21: count it as written, by the app's rules).
// node --import ./scripts/_ext_resolver.mjs scripts/test_volume.mjs
import { volumeForDay, volumeForProgram } from '../src/utils/volumeCalc.js';
let bad = 0; const check = (l, ok, got) => { console.log((ok ? 'PASS ' : 'FAIL ') + l + (ok ? '' : ` (${JSON.stringify(got)})`)); bad += ok ? 0 : 1; };
const day = (blocks, maxes = {}) => volumeForDay(blocks, maxes);
const ss = (...exercises) => ({ type: 'superset', exercises });

let r = day([{ type: 'warmup', exercises: [{ name: 'Band Walk Forward and Lateral', setsCount: '1', reps: '10', qualifier: 'each' }] }]);
check('warm-up counts nothing', r.lifting === 0 && r.reps === 0 && r.notCounted.length === 0, r);

r = day([ss({ name: 'Barbell Back Squat', setsCount: '3', reps: '5', weight: '200' })]);
check('3 x 5 at 200 = 3,000 compound lbs', r.compound === 3000 && r.auxiliary === 0, r);

r = day([ss({ name: 'Barbell Back Squat', setsCount: '3', isPercentageBased: true, baseMax: 'squat', sets: [1, 2, 3].map(() => ({ reps: 5, percentage: 80 })) })], { squat: 300 });
check('3 x 5 at 80% of 300 (245) = 3,675 lbs', r.lifting === 3675, r);

r = day([ss({ name: 'Machine Leg Extension', setsCount: '3', reps: '10', weight: '50' })]);
check('machine 3 x 10 at 50 = 1,500 auxiliary lbs, no 0.4', r.auxiliary === 1500 && r.compound === 0, r);

r = day([ss({ name: 'Push-Ups', setsCount: '3', reps: '10', weight: 'BWT', bodyweightPct: '25' })]);
check('push-ups: 30 body-weight reps, no pounds, not flagged', r.reps === 30 && r.lifting === 0 && r.noWeight.length === 0, r);

r = day([ss({ name: 'Dumbbell Bench Press', setsCount: '3', reps: '10' })]);
check('no weight written: 30 reps and flagged', r.reps === 30 && r.noWeight.join() === 'Dumbbell Bench Press', r);

r = day([ss({ name: 'Assault Bike', setsCount: '3', calories: '10' }, { name: 'Rowing Machine', setsCount: '3', distance: '500', distanceUnit: 'm' })]);
check('bike 30 cal, row 1,500 m, no pounds', r.cardioCal === 30 && r.cardioMeters === 1500 && r.lifting === 0, r);

r = day([ss({ name: 'Squat Hold', setsCount: '3', duration: '60', durationUnit: 'sec', weight: 'BWT' }, { name: 'Farmers Carry', setsCount: '3', distance: '20', distanceUnit: 'yd', weight: '40' })]);
check('hold and carry listed as not counted', r.notCounted.join() === 'Squat Hold,Farmers Carry' && r.lifting === 0, r);

const rows = volumeForProgram({ '1-1': [ss({ name: 'Barbell Back Squat', setsCount: '3', reps: '5', weight: '200' })], '2-1': [ss({ name: 'Barbell Back Squat', setsCount: '3', reps: '5', weight: '220' })] }, 2, 1, {});
check('weeks add up separately: 3,000 then 3,300', rows.map((x) => x.lifting).join() === '3000,3300', rows);

console.log(`\n${bad} failed`); process.exit(bad ? 1 : 0);
