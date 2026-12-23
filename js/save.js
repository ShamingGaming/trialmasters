// Spielstand auf dem Gerät. Geht der Speicher nicht, läuft das Spiel trotzdem weiter.
import { packen, auspacken } from './spur.js';
const KEY = 'trialmasters-1', GKEY = 'trialmasters-geist3-';
const fresh = () => ({ v: 1, sv: 0, name: '', fahrer: '', namen: [], gid: '', items: { boost: 1, lupe: 1, engel: 1, magnet: 1 }, readLetters: {}, coins: 0, tracks: {}, quests: {}, seen: {}, parts: { gams: 0, wuehler: 0, falke: 0 }, owned: { murmel: true }, up: { murmel: {}, gams: {}, wuehler: {}, falke: {} }, bike: 'murmel', paints: ['rot', 'blau', 'weiss'], huete: [], leicht: {}, look: { paint: 'rot', suit: 'blau', helmet: 'weiss', hut: '' }, stats: { flips: 0, runs: 0, faults: 0, meters: 0, zeit: 0 }, set: { assist: true, umwelt: 0.8, motor: 0.6, quality: 'auto', swap: false, size: 1, gegner: 0 } });
const mix = (base, s) => { for (const k in base) if (s && k in s) { if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && s[k] && typeof s[k] === 'object') base[k] = { ...base[k], ...s[k] }; else if (typeof s[k] === typeof base[k]) base[k] = s[k]; } return base; };
// Die Strecken wurden umgebaut: alte Bestzeiten passen nicht mehr, Medaillen und Kristalle bleiben
// Gegner: früher An oder Aus, jetzt die Anzahl. Ohne eigene Wahl fährt man allein
const STRECKEN = 3, anpassen = s => { for (const k in s.tracks) if (!s.tracks[k]) delete s.tracks[k]; if (![0, 1, 2].includes(s.set.gegner)) s.set.gegner = 0; if (s.sv < STRECKEN) { for (const k in s.tracks) s.tracks[k].time = 0; s.sv = STRECKEN; } return s; };
export let save = anpassen(fresh()); export let storageOk = true;
export function loadSave() { try { const t = localStorage.getItem(KEY); if (t) save = anpassen(mix(fresh(), JSON.parse(t))); localStorage.setItem(KEY + '-t', '1'); } catch { storageOk = false; } return save; }
export function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { storageOk = false; } }
export function resetSave() { save = anpassen(fresh()); for (let i = 0; i < 200; i++) try { localStorage.removeItem(GKEY + i); } catch {} store(); return save; }
// Die eigene beste Fahrt je Strecke, als Aufzeichnung: { time, n: Name, r: Motorrad, rec }
export function getGhost(i) { try { const g = JSON.parse(localStorage.getItem(GKEY + i)), rec = auspacken(g?.p); return rec ? { time: g.time, n: g.n, r: g.r, rec } : null; } catch { return null; } }
export function setGhost(i, g) { try { const { rec, ...q } = g; localStorage.setItem(GKEY + i, JSON.stringify({ ...q, p: packen(rec) })); } catch {} }
// Sicherungscode: Text zum Kopieren, z. B. auf ein neues iPad
export function exportCode() { const b = new TextEncoder().encode(JSON.stringify(save)); let s = ''; b.forEach(c => { s += String.fromCharCode(c); }); return 'TM1-' + btoa(s); }
export function importCode(t) { try { t = t.replace(/\s+/g, ''); if (!t.startsWith('TM1-')) return false; const s = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(4)), c => c.charCodeAt(0)))); if (s.v !== 1 || !s.tracks) return false; save = anpassen(mix(fresh(), s)); store(); return true; } catch { return false; } }
