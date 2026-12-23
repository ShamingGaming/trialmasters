// Aufgezeichnete Fahrten kurz verpackt: 12 Werte je Sekunde (x, y, Winkel, Gewicht), gespeichert als Abweichung von der geraden Fortsetzung.
const Z = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', W = Object.fromEntries([...Z].map((c, i) => [c, i])), FMT = '1';
export const MAX_SPUR = 40000; // Zeichen, das sind rund zehn Minuten Fahrt
export function packen(rec) {
  let s = FMT; const v = [0, 0, 0, 0], d = [0, 0, 0, 0]; const zahl = n => { let u = n < 0 ? -n * 2 - 1 : n * 2; do { const r = u % 32; u = Math.floor(u / 32); s += Z[r + (u ? 32 : 0)]; } while (u); };
  for (let i = 0; i + 3 < rec.length; i += 4) for (let k = 0; k < 4; k++) { const n = Math.round(rec[i + k]) || 0, neu = n - v[k]; zahl(k < 3 ? neu - d[k] : neu); d[k] = neu; v[k] = n; }
  return s;
}
// Gibt null zurück, wenn der Text keine brauchbare Fahrt enthält (er kann aus dem Netz kommen)
export function auspacken(s) {
  if (typeof s !== 'string' || s[0] !== FMT || s.length < 20 || s.length > MAX_SPUR) return null; const rec = [], v = [0, 0, 0, 0], d = [0, 0, 0, 0]; let u = 0, m = 1, k = 0;
  for (let i = 1; i < s.length; i++) { const w = W[s[i]]; if (w === undefined) return null; u += (w & 31) * m; if (w & 32) { m *= 32; if (m > 1e9) return null; continue; } let n = u % 2 ? -(u + 1) / 2 : u / 2; u = 0; m = 1; if (k < 3) n += d[k]; d[k] = n; v[k] += n; if (Math.abs(v[k]) > 2e6) return null; rec.push(v[k]); k = (k + 1) % 4; }
  return k === 0 && m === 1 && rec.length >= 48 ? rec : null;
}
// Wann hatte der Geist die Stelle x endgültig hinter sich? Für den Abstand in Sekunden (nach einem Sturz zählt erst die Durchfahrt danach)
export function zeitBei(rec) { const n = rec.length / 4, w = new Float32Array(n); let m = 1e9; for (let i = n - 1; i >= 0; i--) w[i] = m = Math.min(m, rec[i * 4] / 100); return x => { let a = 0, b = n - 1; if (x >= w[b]) return b / 12; if (x <= w[0]) return 0; while (b - a > 1) { const c = (a + b) >> 1; if (w[c] < x) a = c; else b = c; } return (a + (x - w[a]) / Math.max(1e-6, w[b] - w[a])) / 12; }; }
