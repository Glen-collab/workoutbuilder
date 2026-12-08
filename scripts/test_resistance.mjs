// The Resistance box reads and writes the one weight string the app already understands.
import { readResistance, writeResistance } from '../src/utils/resistance.js';
let bad = 0; const check = (l, ok, got) => { console.log((ok ? 'PASS ' : 'FAIL ') + l + (ok ? '' : ` (${JSON.stringify(got)})`)); bad += ok ? 0 : 1; };
for (const [raw, kind, amount] of [['135', 'lbs', '135'], ['135 lbs', 'lbs', '135'], ['20 kg', 'kg', '20'], ['BWT', 'bw', ''], ['bodyweight', 'bw', ''], ['Red band', 'band', 'Red'], ['red band', 'band', 'red'], ['25-35', 'lbs', '25-35'], ['', 'lbs', '']])
  check(`"${raw}" reads as ${kind} ${amount}`, JSON.stringify(readResistance(raw)) === JSON.stringify({ kind, amount }), readResistance(raw));
for (const [kind, amount, want] of [['lbs', '135', '135'], ['kg', '20', '20 kg'], ['bw', '', 'BWT'], ['band', 'Blue', 'Blue band'], ['band', '', 'Band'], ['lbs', '', '']])
  check(`${kind} ${amount} saves "${want}"`, writeResistance(kind, amount) === want, writeResistance(kind, amount));
for (const raw of ['135', '20 kg', 'BWT', 'Red band']) { const r = readResistance(raw); check(`"${raw}" round-trips`, writeResistance(r.kind, r.amount) === raw, writeResistance(r.kind, r.amount)); }
console.log(bad + ' failed');
