// The builder's "exercises to check" (Glen, 2026-12-08). Run: node --import ./scripts/_ext_resolver.mjs scripts/test_check_program.mjs
import { exerciseProblem } from '../src/utils/checkProgram.js';
let bad = 0; const check = (l, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + l); bad += ok ? 0 : 1; };
check('a bike with no calories, time or distance', exerciseProblem({ name: 'Assault Bike', setsCount: '3' }, 'conditioning').startsWith('is cardio with no calories'));
check('3 x 5 cal is fine', exerciseProblem({ name: 'Assault Bike', setsCount: '3', calories: '5' }, 'conditioning') === '');
check('10 minutes is fine', exerciseProblem({ name: 'Rowing Machine', duration: '10' }, 'conditioning') === '');
check('a crunch is not cardio', exerciseProblem({ name: 'Disk Crunch', reps: '25' }, 'superset') === '');
check('15 reps with an old 10-10-8-8 under it', exerciseProblem({ name: 'Barbell Bench Press', reps: '15', sets: [{ reps: 10 }, { reps: 10 }, { reps: 8 }, { reps: 8 }] }, 'superset') === 'says 15 reps, but still has an old set list (10-10-8-8) under it');
check('a list that agrees is fine', exerciseProblem({ name: 'Barbell Bench Press', reps: '10', sets: [{ reps: 10 }, { reps: 10 }] }, 'superset') === '');
check('a percentage scheme is not a leftover', exerciseProblem({ name: 'Barbell Bench Press', reps: '15', isPercentageBased: true, sets: [{ reps: 10 }] }, 'superset') === '');
check('warm-ups are never checked', exerciseProblem({ name: 'Bike', setsCount: '1' }, 'warmup') === '');
console.log(bad + ' failed');
