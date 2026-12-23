// Bestenliste: Einträge zuerst auf dem Gerät, dann online. Ohne Internet warten sie und werden später nachgereicht.
import { ADRESSE } from './bestenliste-adresse.js';
import { save, store, getGhost } from './save.js';
import { packen, auspacken, MAX_SPUR } from './spur.js';
import { TRACKS } from './tracks.js';
const KEY = 'trialmasters-liste2', SKEY = 'trialmasters-spur-', PROBE = typeof location !== 'undefined' && (/^(localhost|127\.|\[::1\])/.test(location.hostname) || /claude/.test(location.hostname) || location.protocol !== 'https:'), // Beim Entwickeln und in Vorschauen nie in die echte Liste schreiben
  AD = String((typeof window !== 'undefined' && window.__LISTE) || (PROBE ? '' : ADRESSE) || '').trim().replace(/\/+$/, ''), RAD = ['murmel', 'gams', 'wuehler', 'falke'];
export const eingerichtet = () => AD.startsWith('http'); export let stand = 'neu'; // neu, ok, offline
let D = { e: {}, post: [], netz: {} }; try { const t = JSON.parse(localStorage.getItem(KEY)); if (t?.e) D = { e: t.e, post: t.post || [], netz: t.netz || {}, nach: t.nach }; } catch {}
const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
export const sauber = n => String(n || '').replace(/[<>\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
const gleich = n => sauber(n).toLocaleLowerCase('de');
function kennung(name) { if (!save.gid) { const b = new Uint32Array(2); crypto.getRandomValues(b); save.gid = [...b].map(x => x.toString(36)).join(''); store(); } let a = 5381, b = 52711; for (const c of save.gid + ':' + gleich(name)) { const k = c.codePointAt(0); a = Math.imul(a, 33) ^ k; b = Math.imul(b, 31) ^ k; } return ((a >>> 0).toString(36) + (b >>> 0).toString(36)).padStart(14, '0').slice(0, 14); }
const zahl = (v, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : a;
const lesbar = e => { if (!e || typeof e !== 'object') return null; const n = sauber(e.n); return n && Number.isFinite(e.z) && e.z >= 5000 ? { n, z: zahl(e.z, 5000, 3600000), f: zahl(e.f, 0, 999), m: zahl(e.m, 1, 3), r: RAD.includes(e.r) ? e.r : 'murmel', b: zahl(e.b, 0, 3), s: zahl(e.s, 0, 99), g: e.g === 1 ? 1 : 0, d: zahl(e.d, 0, 9e15) } : null; };
const besser = (a, b) => a.z !== b.z ? a.z < b.z : a.f < b.f;
// Eine Person steht je Strecke einmal in der Liste, mit ihrer schnellsten Fahrt
function ordnen(...quellen) { const p = new Map(); for (const q of quellen) for (const [id, roh] of Object.entries(q || {})) { const e = lesbar(roh); if (!e) continue; const k = gleich(e.n), alt = p.get(k); if (!alt || besser(e, alt)) p.set(k, { ...e, id, eigen: !!alt?.eigen || q.__lokal === 1 }); else if (q.__lokal === 1) alt.eigen = true; } return [...p.values()].sort((a, b) => a.z - b.z || a.f - b.f || a.d - b.d); }
const lokal = i => Object.defineProperty({ ...D.e[i] }, '__lokal', { value: 1 });
export const liste = i => ordnen(D.netz[i], lokal(i));

// Fahrten aus der Zeit, bevor es die gemeinsame Liste gab, einmal nachreichen
if (eingerichtet() && !D.nach) { D.nach = 1; for (const i in D.e) for (const id in D.e[i]) if (!D.post.some(p => p[0] === +i && p[1] === id)) D.post.push([+i, id]); sichern(); }

// ---------- Netz ----------
async function ruf(pfad, opt = {}, ms = 9000, ast = 'strecken') { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { return await fetch(AD + '/v1/' + ast + pfad, { ...opt, signal: c.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }); } finally { clearTimeout(t); } }
const unterwegs = {}; // eine Abfrage je Strecke zur selben Zeit
export function holen(i) { if (!eingerichtet()) return Promise.resolve(liste(i)); return unterwegs[i] ||= (async () => { try { const r = await ruf(`/s${i}.json?orderBy=%22z%22&limitToFirst=60`); if (!r.ok) throw 0; D.netz[i] = await r.json() || {}; stand = 'ok'; sichern(); } catch { stand = 'offline'; } finally { delete unterwegs[i]; } return liste(i); })(); }
export const vorladen = i => { if (eingerichtet()) { holen(i); senden(); } };
let sendet = false;
export async function senden() { // reicht wartende Einträge nach
  if (!eingerichtet() || sendet || !D.post.length) return; sendet = true;
  try { for (const [i, id] of [...D.post]) { if (offen && +i === offen.i && id === offen.id) continue; const e = D.e[i]?.[id], weg = () => { D.post = D.post.filter(p => p[0] !== i || p[1] !== id); sichern(); }; if (!e) { weg(); continue; }
    const r = await ruf(`/s${i}/${id}.json`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ n: e.n, z: e.z, f: e.f, m: e.m, r: e.r, b: e.b, s: e.s, g: e.g || 0, d: { '.sv': 'timestamp' } }) }); if (r.status >= 500 || r.status === 429) throw 0; if ((r.status === 401 || r.status === 403) && +i >= 30) continue; /* Die Datenbank kennt die neue Strecke noch nicht: später noch einmal */ if (r.ok) (D.netz[i] ||= {})[id] = { ...e };
    const sp = e.g ? spurHier(i, id) : null; if (sp?.z === e.z) { const q = await ruf(`/s${i}/${id}.json`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(sp) }, 15000, 'spuren'); if (q.status >= 500 || q.status === 429) throw 0; } weg(); stand = 'ok'; } } catch { stand = 'offline'; } finally { sendet = false; }
}
if (typeof document !== 'undefined') { addEventListener('online', () => senden()); document.addEventListener('visibilitychange', () => { if (!document.hidden) senden(); }); setTimeout(senden, 5000); } // auch gleich nach dem Öffnen des Spiels

// ---------- Geister: aufgezeichnete Fahrten ----------
// Jede Fahrt in der Liste bringt ihre Aufzeichnung mit. Sie liegt getrennt von der Liste und wird erst geladen, wenn jemand gegen sie antritt.
const spurHier = (i, id) => { try { const q = JSON.parse(localStorage.getItem(SKEY + i + '-' + id)); return q && typeof q.p === 'string' ? q : null; } catch { return null; } };
const spurAblegen = (i, id, q) => { try { if (q) localStorage.setItem(SKEY + i + '-' + id, JSON.stringify(q)); else localStorage.removeItem(SKEY + i + '-' + id); return !!q; } catch { return false; } };
// Wer steht als Geist zur Wahl? Zuerst die eigene beste Fahrt, dann die Bestenliste
export function geister(i) {
  const ich = gleich(save.fahrer || save.name || 'Alex'), L = liste(i), mein = L.find(e => gleich(e.n) === ich), hier = getGhost(i), W = []; const eigen = hier && (!hier.n || gleich(hier.n) === ich) ? hier : null;
  if (eigen && (!mein?.g || eigen.time * 1000 <= mein.z + 6)) W.push({ art: 'eigen', n: mein?.n || save.fahrer || save.name, z: Math.round(eigen.time * 1000), r: eigen.r || 'murmel', rec: eigen.rec }); else if (mein?.g) W.push({ ...mein, art: 'eigen', rang: 1 + L.indexOf(mein) });
  L.forEach((e, k) => { if (e.g && gleich(e.n) !== ich) W.push({ ...e, art: 'liste', rang: k + 1 }); }); return W;
}
// Lädt die Aufzeichnung dazu. null heißt: gerade nicht zu bekommen
export async function geistLaden(i, e) {
  const fertig = (z, rec) => ({ name: e.n, eigen: e.art === 'eigen', zeit: z / 1000, rad: e.r, rec }); if (e.rec) return fertig(e.z, e.rec); const hier = spurHier(i, e.id); let q = hier?.z === e.z ? hier : null;
  if (!q && eingerichtet()) try { const r = await ruf(`/s${i}/${e.id}.json`, {}, 12000, 'spuren'); if (r.ok) q = await r.json(); } catch {} q ||= hier; const rec = auspacken(q?.p); return rec && Number.isFinite(q.z) ? fertig(zahl(q.z, 5000, 3600000), rec) : null;
}

// ---------- Eintragen ----------
let offen = null; // die letzte Fahrt, solange das Ergebnis noch auf dem Bildschirm steht
export function melden(i, f) { offen = { i, alt: null, f }; return eintragen(f.name); }
function eintragen(name) {
  const { i, f } = offen; name = sauber(name) || 'Alex'; const id = kennung(name), L = D.e[i] ||= {}, e = { n: name, z: zahl(f.zeit * 1000, 5000, 3600000), f: zahl(f.stuerze, 0, 999), m: f.medaille, r: f.rad, b: f.boni, s: zahl(f.saltos, 0, 99), d: Date.now() }, alt = lesbar(L[id]); offen.id = id; offen.alt = L[id] || null; offen.neu = !alt || besser(e, alt); if (offen.neu) { offen.altSpur = spurHier(i, id); offen.p ??= f.rec?.length ? packen(f.rec) : ''; e.g = offen.p.length >= 20 && offen.p.length <= MAX_SPUR && spurAblegen(i, id, { z: e.z, p: offen.p }) ? 1 : 0; L[id] = e; if (eingerichtet() && !D.post.some(p => p[0] === i && p[1] === id)) D.post.push([i, id]); offen.gepostet = true; } sichern(); return stelle();
}
function stelle() { const L = liste(offen.i), n = gleich(D.e[offen.i][offen.id]?.n || ''), rang = 1 + L.findIndex(e => gleich(e.n) === n); return { name: D.e[offen.i][offen.id].n, rang, von: L.length, neu: offen.neu }; }
export const aktuell = () => offen && stelle();
// Jemand anderes ist gefahren: Der Eintrag wandert zu diesem Namen
export function umbenennen(name) { if (!offen) return null; const L = D.e[offen.i]; if (offen.neu) { spurAblegen(offen.i, offen.id, offen.alt ? offen.altSpur : null); if (offen.alt) L[offen.id] = offen.alt; else { delete L[offen.id]; D.post = D.post.filter(p => p[0] !== offen.i || p[1] !== offen.id); } } merkeName(name); return eintragen(name); }
export function abschliessen() { offen = null; senden(); }
export function merkeName(n) { n = sauber(n); if (n) { save.namen = [n, ...save.namen.filter(x => gleich(x) !== gleich(n))].slice(0, 6); save.fahrer = n; store(); } }

// ---------- Gesamtwertung ----------
const PKT = [10, 8, 6, 5, 4, 3, 2];
export async function gesamt() { if (eingerichtet()) try { const r = await ruf('.json', {}, 12000); if (!r.ok) throw 0; const a = await r.json() || {}; for (let i = 0; i < TRACKS.length; i++) D.netz[i] = a['s' + i] || {}; stand = 'ok'; sichern(); } catch { stand = 'offline'; } return gesamtLokal(); }
export function gesamtLokal() { const p = new Map(); for (let i = 0; i < TRACKS.length; i++) liste(i).forEach((e, r) => { const k = gleich(e.n), q = p.get(k) || { n: e.n, punkte: 0, strecken: 0, gold: 0, siege: 0, stuerze: 0, zeit: 0, eigen: false }; q.punkte += PKT[r] || 1; q.strecken++; q.gold += e.m === 3; q.siege += r === 0; q.stuerze += e.f; q.zeit += e.z / 1000; q.eigen ||= e.eigen; p.set(k, q); }); return [...p.values()].sort((a, b) => b.punkte - a.punkte || a.zeit - b.zeit); }
export const wartend = () => D.post.length;
