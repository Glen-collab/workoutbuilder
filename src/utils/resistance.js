// Resistance (Glen, 2026-12-08): pounds, kilos, body weight or a band, one box and a menu.
// Saved as one string the app already reads: "135", "20 kg", "BWT", "Red band".
export const BAND_COLORS = ['Yellow', 'Red', 'Green', 'Blue', 'Black', 'Purple', 'Orange'];
export function readResistance(raw) {
  const w = String(raw ?? '').trim();
  if (/^(bw|bwt|bw\.|body ?weight|body ?wt\.?)$/i.test(w)) return { kind: 'bw', amount: '' };
  if (/band/i.test(w)) return { kind: 'band', amount: w.replace(/\s*bands?\s*/i, '').trim() };
  if (/kgs?$/i.test(w)) return { kind: 'kg', amount: w.replace(/\s*kgs?$/i, '').trim() };
  return { kind: 'lbs', amount: w.replace(/\s*(lbs?\.?|pounds?)$/i, '').trim() };
}
export function writeResistance(kind, amount) {
  const a = String(amount ?? '').trim();
  if (kind === 'bw') return 'BWT';
  if (kind === 'band') return a ? `${a} band` : 'Band';
  if (kind === 'kg') return a ? `${a} kg` : '';
  return a;
}

