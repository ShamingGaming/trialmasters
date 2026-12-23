// Spielstand auf dem Gerät. Geht der Speicher nicht, läuft das Spiel trotzdem weiter.
const KEY = 'trialmasters-1', GKEY = 'trialmasters-geist-';
const fresh = () => ({ v: 1, name: '', coins: 0, tracks: {}, quests: {}, seen: {}, parts: { gams: 0, wuehler: 0, falke: 0 }, owned: { murmel: true }, up: { murmel: {}, gams: {}, wuehler: {}, falke: {} }, bike: 'murmel', paints: ['rot', 'blau', 'weiss'], look: { paint: 'rot', suit: 'blau', helmet: 'weiss' }, stats: { flips: 0, runs: 0, faults: 0, meters: 0 }, set: { assist: true, music: 0.5, sfx: 0.8, quality: 'auto', swap: false, size: 1, ghost: true } });
const mix = (base, s) => { for (const k in base) if (s && k in s) { if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && s[k] && typeof s[k] === 'object') base[k] = { ...base[k], ...s[k] }; else if (typeof s[k] === typeof base[k]) base[k] = s[k]; } return base; };
export let save = fresh(); export let storageOk = true;
export function loadSave() { try { const t = localStorage.getItem(KEY); if (t) save = mix(fresh(), JSON.parse(t)); localStorage.setItem(KEY + '-t', '1'); } catch { storageOk = false; } return save; }
export function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { storageOk = false; } }
export function resetSave() { save = fresh(); for (let i = 0; i < 30; i++) try { localStorage.removeItem(GKEY + i); } catch {} store(); return save; }
export function getGhost(i) { try { return JSON.parse(localStorage.getItem(GKEY + i)); } catch { return null; } }
export function setGhost(i, g) { try { localStorage.setItem(GKEY + i, JSON.stringify(g)); } catch {} }
// Sicherungscode: Text zum Kopieren, z. B. auf ein neues iPad
export function exportCode() { const b = new TextEncoder().encode(JSON.stringify(save)); let s = ''; b.forEach(c => { s += String.fromCharCode(c); }); return 'TM1-' + btoa(s); }
export function importCode(t) { try { t = t.replace(/\s+/g, ''); if (!t.startsWith('TM1-')) return false; const s = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(4)), c => c.charCodeAt(0)))); if (s.v !== 1 || !s.tracks) return false; save = mix(fresh(), s); store(); return true; } catch { return false; } }
