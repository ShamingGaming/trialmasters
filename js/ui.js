// Menüs: Titel, Karte, Aufträge, Werkstatt, Einstellungen, Dialoge, Ergebnis
import { save, store, exportCode, importCode, resetSave, storageOk } from './save.js';
import { TRACKS, REGIONS } from './tracks.js';
import { BIKES } from './physics.js';
import { PEOPLE, portrait, SCENES, QUESTS, PARTS_NEEDED, BIKE_TEXT } from './story.js';
import { PAINTS } from './render.js';
import { play, setVolumes } from './audio.js';

const $ui = document.getElementById('ui'); let G = null;               // G: Spielsteuerung aus main.js
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const X = '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg>';
export const ICON = {
  coin: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#f6bd16"/><circle cx="16" cy="16" r="10" fill="none" stroke="#9a6a00" stroke-width="2"/><path d="m8 20 6-8 3 4 2-2 5 6z" fill="#9a6a00"/></svg>',
  crys: '<svg viewBox="0 0 32 32"><path d="m16 2 9 10-9 18-9-18z" fill="#59e0ef"/><path d="m16 2 4 10-4 18-4-18z" fill="#c4f7fc"/></svg>',
  fall: '<svg viewBox="0 0 32 32"><path d="M4 18a12 12 0 0 1 24 0v4H4z" fill="#fff"/><path d="M13 14h15v6H15z" fill="#14202b"/><path d="m8 25 4 4M12 25l-4 4" stroke="#ff6a5a" stroke-width="3"/></svg>',
  gear: '<svg viewBox="0 0 32 32" fill="#fff"><path d="M13 2h6l1 4 3 1 4-2 3 5-3 3v6l3 3-3 5-4-2-3 1-1 4h-6l-1-4-3-1-4 2-3-5 3-3v-6l-3-3 3-5 4 2 3-1zm3 9a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>',
  wr: '<svg viewBox="0 0 32 32" fill="#fff"><path d="M28 9a8 8 0 0 1-11 8L8 28l-4-4 11-9A8 8 0 0 1 24 4l-5 5 1 3 3 1z"/></svg>',
  letter: '<svg viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="19" rx="3" fill="#fff"/><path d="m4 9 12 10L28 9" fill="none" stroke="#c9242b" stroke-width="3"/></svg>',
  part: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="10" fill="none" stroke="#6d6455" stroke-width="7" stroke-dasharray="5 2.8"/><circle cx="16" cy="16" r="8" fill="#8f8675"/><circle cx="16" cy="16" r="3" fill="#fff"/></svg>',
};
export function medal(l) { const c = [['#d9d0bc', '#bdb39c'], ['#c67f45', '#8e5327'], ['#cfd6dc', '#8d99a3'], ['#f8c52a', '#b98300']][l]; return `<svg viewBox="0 0 64 64" aria-label="${['keine Medaille', 'Bronze', 'Silber', 'Gold'][l]}"><path d="M18 2h12l6 22-12 4zM46 2H34l-6 22 12 4z" fill="${l ? '#c9242b' : '#c9c0ab'}"/><circle cx="32" cy="41" r="20" fill="${c[1]}"/><circle cx="32" cy="40" r="17" fill="${c[0]}"/><path d="m20 47 9-14 5 7 3-3 7 10z" fill="${c[1]}"/></svg>`; }
export const fmt = t => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1).replace('.', ','); };
const num = n => n.toLocaleString('de-DE');
const nm = s => esc(s).replaceAll('{n}', esc(save.name || 'Fahrer'));

// ---------- Fortschritt ----------
export const doneTrack = i => (save.tracks[i]?.medal || 0) > 0;
export const isOpen = i => i === 0 || doneTrack(i - 1) || doneTrack(i);
export const totalCrystals = () => Object.values(save.tracks).reduce((a, t) => a + (t.crystals?.length || 0), 0);
const cntMedal = l => Object.values(save.tracks).filter(t => t.medal >= l).length;
export const questOpen = q => !save.quests[q.id] && (q.after < 0 || doneTrack(q.after));
export function questState(q, run) { // run: letzte Fahrt oder null
  const g = q.goal, on = g.track === undefined || run?.track === g.track; let v = 0, max = 1;
  if (g.t === 'finish') v = doneTrack(g.track) ? 1 : 0; else if (g.t === 'faults') v = run && on && run.faults <= g.n && !run.skipped ? 1 : 0; else if (g.t === 'ghost') v = run && on && run.beatVera ? 1 : 0;
  else if (g.t === 'medals') { v = cntMedal(g.lvl); max = g.n; } else if (g.t === 'crystals') { v = totalCrystals(); max = g.n; } else if (g.t === 'flips') { v = save.stats.flips; max = g.n; }
  else if (g.t === 'wheelie') v = run && run.wheelie >= g.n ? 1 : 0; else if (g.t === 'air') v = run && run.air >= g.n ? 1 : 0; else if (g.t === 'flipsRun') v = run && run.flips >= g.n ? 1 : 0;
  return { v: Math.min(v, max), max, ok: v >= max };
}
export function grant(r) { save.coins += r.coins || 0; if (r.part) { save.parts[r.part]++; if (save.parts[r.part] >= PARTS_NEEDED[r.part]) save.owned[r.part] = true; } if (r.paint && !save.paints.includes(r.paint)) save.paints.push(r.paint); }
const PN = { rot: 'Rot', gelb: 'Gelb', blau: 'Blau', gruen: 'Grün', orange: 'Orange', weiss: 'Weiß', tuerkis: 'Türkis', violett: 'Violett' };
const reward = r => `<span class="rw"><span>${num(r.coins)} Taler</span>${r.part ? `<span>Bauteil für ${BIKES[r.part].name}</span>` : ''}${r.paint ? `<span>Farbe ${PN[r.paint]}</span>` : ''}</span>`;

// ---------- Grundgerüst ----------
let handlers = {};
function show(html, h = {}) { $ui.innerHTML = html + '<div class="quer">Quer gehalten spielt es sich am besten</div>'; handlers = h; }
export function clear() { $ui.innerHTML = ''; handlers = {}; }
$ui.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, v] = b.dataset.a.split(':'); if (handlers[a]) { play('tap'); handlers[a](v, b); } });
export function init(game) { G = game; }

export function title() {
  G.demo(); const started = !!save.name;
  show(`<div class="title"><div><h1>Trialmasters</h1><p class="su">Die letzte Seilbahn</p></div><div class="row"><button class="sign" data-a="go">${started ? 'Weiterfahren' : 'Losfahren'}</button><button class="btn" data-a="set">Einstellungen</button></div></div>`, { go: () => started ? map() : askName(), set: () => settings(title) });
}
function askName() {
  show(`<div class="shade"><div class="card" style="width:min(600px,100%)"><h2>Wie heißt der neue Bergbote?</h2><p style="margin:14px 0">So nennen dich die Leute im Tal.</p><input type="text" id="nm" maxlength="16" autocomplete="off" autocorrect="off" placeholder="Name" aria-label="Name" value="${esc(save.name)}"><div class="act"><button class="sign" data-a="ok">Das bin ich</button></div></div></div>`, { ok: () => { const v = document.getElementById('nm').value.trim(); save.name = v || 'Fahrer'; store(); document.activeElement?.blur(); scrollTo(0, 0); map(); } });
}

// ---------- Dialoge ----------
export function scene(key, then) {
  const s = SCENES[key]; if (!s || save.seen[key]) return then(); let i = 0; const box = document.createElement('div'); box.className = 'scene'; $ui.append(box);
  const draw = () => { const [w, t] = s[i]; box.innerHTML = `<div class="box">${portrait(w)}<div class="tx"><h3>${PEOPLE[w].name} <small>${PEOPLE[w].job}</small></h3><p>${nm(t)}</p><span class="wt">${i < s.length - 1 ? 'Tippen für weiter' : 'Tippen und los'}</span></div></div>`; };
  let last = 0; draw(); box.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - last < 200) return; last = performance.now(); play('tap'); if (++i < s.length) draw(); else { save.seen[key] = 1; store(); box.remove(); then(); } });
}

// ---------- Karte ----------
const SPOTS = [[[12, 82], [27, 70], [41, 80], [56, 64], [71, 72], [86, 52]], [[12, 78], [26, 62], [42, 74], [55, 56], [71, 66], [87, 48]], [[12, 70], [27, 82], [42, 66], [57, 76], [70, 57], [87, 60]], [[12, 80], [27, 66], [41, 76], [56, 60], [72, 70], [87, 50]], [[12, 82], [25, 68], [40, 74], [54, 57], [69, 62], [86, 40]]];
const gondel = ri => { const t = .3 + ri * .11, u = 1 - t; return `<svg class="gon" viewBox="0 0 60 74" style="left:${-2 * u * u + 100 * u * t + 102 * t * t}%;top:${(34 - ri) * u * u + 2 * u * t * (46 - ri) + (24 - ri) * t * t}%"><path d="M18 4h24v5H18zM28 8q6 10 2 20h-4q4-10-1-20z" fill="#22282d"/><rect x="3" y="27" width="54" height="44" rx="8" fill="#c9242b"/><path d="M8 34h13v16H8zM23.500 34h13v16h-13zM39 34h13v16H39z" fill="#cfeaf2"/><path d="M3 54h54v5H3zM1 25h58v5H1z" fill="#fbf4e2"/></svg>`; };
export function map(at) {
  G.menu(); const cur = Math.min(29, TRACKS.findIndex((_, i) => !doneTrack(i)) < 0 ? 29 : TRACKS.findIndex((_, i) => !doneTrack(i))); const reg0 = at ?? Math.floor(cur / 6); const nq = QUESTS.filter(questOpen).length, end = doneTrack(29);
  const regs = REGIONS.map((r, ri) => {
    const open = isOpen(ri * 6), S = SPOTS[ri]; const d = S.map(([x, y], i) => (i ? `S ${x - 6} ${y} ${x} ${y}` : `M -4 ${y + 4} S ${x - 6} ${y} ${x} ${y}`)).join(' ');
    const cable = `<path d="M-2 ${34 - ri} Q50 ${46 - ri} 102 ${24 - ri}" fill="none" stroke="#22282d" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
    return `<section class="reg r${ri}" data-r="${ri}" style="background-image:url(img/karte-${ri}.jpg)"><svg class="way" viewBox="0 0 100 100" preserveAspectRatio="none">${cable}<path d="${d}" fill="none" stroke="#0005" stroke-width="17" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="#fbf4e2" stroke-width="11" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="#c9242b" stroke-width="4" stroke-dasharray="12 10" vector-effect="non-scaling-stroke"/></svg>${gondel(ri)}
      <h2>${r.name}<small>${doneTrack(ri * 6 + 5) ? r.gear + ' gefunden' : r.sub}</small></h2>${S.map(([x, y], k) => { const i = ri * 6 + k, o = isOpen(i), t = save.tracks[i], ex = QUESTS.some(q => questOpen(q) && q.goal.track === i && o); return `<button class="node ${o ? '' : 'zu'} ${o && !doneTrack(i) ? 'neu' : ''}" style="left:${x}%;top:${y}%" data-a="${o ? 'track' : 'zu'}:${i}" aria-label="Strecke ${i + 1}, ${TRACKS[i].name}${o ? '' : ', noch gesperrt'}">${i + 1}${t?.medal ? `<span class="md">${medal(t.medal)}</span>` : ''}${ex ? '<span class="ex">!</span>' : ''}${o ? `<em>${TRACKS[i].name}</em>` : ''}</button>`; }).join('')}
      ${open ? '' : `<div class="lockmsg">Erst „${TRACKS[ri * 6 - 1].name}“ schaffen</div>`}</section>`;
  }).join('');
  const arrow = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  show(`<div class="map" id="mp">${regs}</div><div class="top"><div class="grp"><button class="pill" data-a="quests">${ICON.letter}Aufträge${nq ? `<span class="n">${nq}</span>` : ''}</button><button class="pill" data-a="shop">${ICON.wr}Werkstatt</button></div><div class="grp"><span class="pill">${ICON.crys}${totalCrystals()}</span><span class="pill">${ICON.coin}${num(save.coins)}</span><button class="pill" data-a="set" aria-label="Einstellungen">${ICON.gear}</button></div></div><button class="arr l" data-a="pg:-1" aria-label="Vorige Region">${arrow('M15 4 7 12l8 8')}</button><button class="arr r" data-a="pg:1" aria-label="Nächste Region">${arrow('m9 4 8 8-8 8')}</button>`, {
    track: i => trackCard(+i), zu: () => G.toast('Erst die Strecke davor schaffen'), quests: () => quests(), shop, set: () => settings(() => map(page())), pg: d => { const m = document.getElementById('mp'); m.scrollTo({ left: (page() + +d) * m.clientWidth, behavior: 'smooth' }); },
  });
  const m = document.getElementById('mp'), page = () => Math.round(m.scrollLeft / (m.clientWidth || 1)); m.scrollLeft = reg0 * m.clientWidth; const upd = () => { const p = page(); document.querySelector('.arr.l').hidden = p <= 0; document.querySelector('.arr.r').hidden = p >= 4; G.region(p); }; m.addEventListener('scroll', upd, { passive: true }); upd();
  if (end && !save.seen.ende) { save.seen.ende = 1; store(); }
}
function modal(html, h, cls = '') { document.querySelector('.shade')?.remove(); const d = document.createElement('div'); d.className = 'shade'; d.innerHTML = `<div class="card ${cls}">${html}</div>`; $ui.append(d); const old = handlers; handlers = { ...old, close: () => { d.remove(); handlers = old; }, ...h }; }
const head = t => `<div class="hd"><h2>${t}</h2><button class="x" data-a="close" aria-label="Schließen">${X}</button></div>`;
function trackCard(i) {
  const t = save.tracks[i] || {}, l = G.limits(i), qs = QUESTS.filter(q => questOpen(q) && q.goal.track === i), m = t.medal || 0;
  modal(`${head(TRACKS[i].name)}<div class="mrow"><div class="${m >= 1 ? '' : 'off'}">${medal(1)}<span><b>Bronze</b>Ziel erreichen</span></div><div class="${m >= 2 ? '' : 'off'}">${medal(2)}<span><b>Silber</b>unter ${fmt(l.silver)}, höchstens 3 Stürze</span></div><div class="${m >= 3 ? '' : 'off'}">${medal(3)}<span><b>Gold</b>unter ${fmt(l.gold)}, ohne Sturz</span></div></div>
    <div class="facts"><span>Bestzeit <b>${t.time ? fmt(t.time) : '–'}</b></span><span>Vera <b>${l.vera ? fmt(l.vera) : '–'}</b></span><span>Kristalle <b>${t.crystals?.length || 0} von 3</b></span></div>${qs.map(q => `<div class="qi" style="margin-bottom:10px">${portrait(q.who)}<div><h3>${q.title}</h3><p>${nm(q.text)}</p></div></div>`).join('')}
    <div class="act"><button class="sign" data-a="ride">Losfahren</button><button class="btn" data-a="shop">Werkstatt: ${BIKES[save.bike].name}</button></div>`, { ride: () => { document.querySelector('.shade')?.remove(); scene('pre' + i, () => G.start(i)); } });
}
function quests() {
  const list = QUESTS.filter(questOpen), dn = QUESTS.filter(q => save.quests[q.id]);
  const card = (q, f) => { const s = questState(q, null); return `<div class="qi ${f ? 'fertig' : ''}">${portrait(q.who)}<div style="flex:1"><h3>${q.title}</h3><p>${nm(f ? q.done : q.text)}</p>${f ? '' : (s.max > 1 ? `<div class="pg"><i style="width:${s.v / s.max * 100}%"></i></div><small>${s.v} von ${s.max}</small>` : '') + reward(q.reward)}</div></div>`; };
  modal(`${head('Aufträge')}${list.length ? `<div class="ql">${list.map(q => card(q)).join('')}</div>` : '<p>Gerade ist nichts offen. Fahr weiter, dann melden sich die Leute aus dem Tal.</p>'}${dn.length ? `<h3 style="font-size:30px;margin:24px 0 12px">Erledigt: ${dn.length} von ${QUESTS.length}</h3><div class="ql">${dn.slice().reverse().map(q => card(q, 1)).join('')}</div>` : ''}`, {}, 'wide');
}

// ---------- Werkstatt ----------
const UPS = { motor: ['Motor', 'mehr Kraft und Tempo'], reifen: ['Reifen', 'mehr Halt am Hang und auf Eis'], fahrwerk: ['Fahrwerk', 'weichere Landungen'], balance: ['Balance', 'schneller drehen und fangen'] }; const COST = [120, 200, 300, 420, 560];
let look3 = null;
export function shop() {
  G.garage(look3 || save.bike); const id = look3 || save.bike, own = !!save.owned[id], up = save.up[id] || (save.up[id] = {}), need = PARTS_NEEDED[id], have = Math.min(need, save.parts[id] || 0);
  const swatch = (k, c) => { const o = save.paints.includes(c); return `<button data-a="col:${k}.${c}" class="${save.look[k] === c ? 'on' : ''} ${o ? '' : 'zu'}" style="background:${PAINTS[c]}" aria-label="${PN[c]}${o ? '' : ', kostet 250 Taler'}"></button>`; };
  const old = document.querySelector('.panel')?.scrollTop || 0;
  show(`<div class="shop"><div class="top" style="right:auto"><div class="grp"><button class="pill" data-a="map"><svg viewBox="0 0 24 24" fill="#fff"><path d="M15 4 7 12l8 8 2-2-6-6 6-6z"/></svg>Karte</button><span class="pill">${ICON.coin}${num(save.coins)}</span></div></div><div class="panel"><h2>Hedis Werkstatt</h2><div class="bikes">${Object.keys(BIKES).map(b => `<button data-a="bike:${b}" class="${b === id ? 'on' : ''}">${BIKES[b].name}${save.owned[b] ? '' : `<br>${Math.min(PARTS_NEEDED[b], save.parts[b] || 0)}/${PARTS_NEEDED[b]} Teile`}</button>`).join('')}</div><p>${BIKE_TEXT[id]}</p>
    ${own ? Object.entries(UPS).map(([k, [n, d]]) => { const l = up[k] || 0; return `<div class="upg"><div><h3>${n}</h3><small>${d}</small><div class="dots">${[0, 1, 2, 3, 4].map(z => `<i class="${z < l ? 'f' : ''}"></i>`).join('')}</div></div>${l >= 5 ? '<b>Fertig</b>' : `<button class="btn" data-a="up:${k}" ${save.coins < COST[l] ? 'disabled' : ''}>${COST[l]} Taler</button>`}</div>`; }).join('') : `<div class="upg" style="display:block"><h3>${have} von ${need} Bauteilen</h3><p style="margin-top:6px">Die Bauteile bekommst du für Aufträge der Talbewohner. Sobald alle da sind, schraubt Hedi die Maschine zusammen.</p></div>`}
    <b class="lb2">Farbe Motorrad</b><div class="cols">${Object.keys(PAINTS).map(c => swatch('paint', c)).join('')}</div><b class="lb2">Farbe Jacke</b><div class="cols">${Object.keys(PAINTS).map(c => swatch('suit', c)).join('')}</div><b class="lb2">Farbe Helm</b><div class="cols">${Object.keys(PAINTS).map(c => swatch('helmet', c)).join('')}</div><p style="margin-top:10px;color:var(--mt);font-size:16px">Blasse Farben kosten 250 Taler und gelten dann für alles.</p></div></div>`, {
    map: () => { look3 = null; map(); }, bike: b => { look3 = b; if (save.owned[b]) { save.bike = b; store(); } shop(); },
    up: k => { const l = up[k] || 0; if (l < 5 && save.coins >= COST[l]) { save.coins -= COST[l]; up[k] = l + 1; store(); play('wrench'); shop(); } },
    col: v => { const [k, c] = v.split('.'); if (!save.paints.includes(c)) { if (save.coins < 250) return G.toast('Dafür fehlen noch Taler'); save.coins -= 250; save.paints.push(c); play('coin'); } save.look[k] = c; store(); shop(); },
  }); document.querySelector('.panel').scrollTop = old;
}

// ---------- Einstellungen ----------
function settings(back) {
  const s = save.set, seg = (k, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-a="s:${k}=${v}" class="${String(s[k]) === String(v) ? 'on' : ''}" aria-pressed="${String(s[k]) === String(v)}">${l}</button>`).join('')}</div>`, row = (n, d, c) => `<div class="set"><span><b>${n}</b><small>${d}</small></span>${c}</div>`;
  modal(`${head('Einstellungen')}${row('Fahrhilfe', 'hält das Motorrad ruhiger, verhindert Überschläge beim Gasgeben', seg('assist', [[true, 'An'], [false, 'Aus']]))}${row('Größe der Tasten', 'für große oder kleine Daumen', seg('size', [[0.85, 'Klein'], [1, 'Mittel'], [1.2, 'Groß']]))}${row('Seiten tauschen', 'Gas nach links, Gewicht nach rechts', seg('swap', [[false, 'Nein'], [true, 'Ja']]))}${row('Geist anzeigen', 'fährt deine Bestzeit oder Veras Zeit mit', seg('ghost', [[true, 'An'], [false, 'Aus']]))}${row('Musik', '', seg('music', [[0, 'Aus'], [0.5, 'Leise'], [1, 'Laut']]))}${row('Geräusche', '', seg('sfx', [[0, 'Aus'], [0.4, 'Leise'], [0.8, 'Laut']]))}${row('Grafik', 'bei Ruckeln kleiner stellen', seg('quality', [['auto', 'Auto'], ['hoch', 'Hoch'], ['mittel', 'Mittel'], ['niedrig', 'Niedrig']]))}
    <div class="act"><button class="btn" data-a="code">Spielstand sichern</button><button class="btn hell" data-a="name">Name ändern</button></div>${storageOk ? '' : '<p style="margin-top:14px;color:var(--rot)"><b>Dieser Browser speichert gerade nichts.</b> Bitte den privaten Modus ausschalten oder den Spielstand als Code sichern.</p>'}`, {
    close: back, s: v => { const [k, w] = v.split('='); s[k] = w === 'true' ? true : w === 'false' ? false : isNaN(+w) ? w : +w; store(); setVolumes({ music: s.music, sfx: s.sfx }); G.applySettings(); settings(back); play('tap'); }, name: askName, code: () => backup(back),
  });
}
function backup(back) {
  modal(`${head('Spielstand sichern')}<p>Dieser Code enthält alles: Medaillen, Taler, Motorräder. Kopiere ihn zum Beispiel in die Notizen. Auf einem neuen iPad fügst du ihn hier wieder ein.</p><textarea id="cd" rows="4" style="margin:14px 0" spellcheck="false" aria-label="Sicherungscode">${exportCode()}</textarea><div class="act"><button class="btn" data-a="cp">Code kopieren</button><button class="btn hell" data-a="leer">Feld leeren</button><button class="btn" data-a="imp">Code einspielen</button></div><p id="cm" style="margin-top:12px;font-weight:700" aria-live="polite"></p><div class="act" style="border-top:2px solid #e7ddc6;padding-top:16px"><button class="btn rot" data-a="weg">Alles von vorn beginnen</button></div>`, {
    close: () => settings(back), cp: () => { const t = document.getElementById('cd'); t.select(); const ok = () => { document.getElementById('cm').textContent = 'Kopiert.'; }; (navigator.clipboard?.writeText(t.value) || Promise.reject()).then(ok, () => { document.getElementById('cm').textContent = 'Bitte den markierten Text selbst kopieren.'; }); },
    leer: () => { const t = document.getElementById('cd'); t.value = ''; t.focus(); }, imp: () => { if (importCode(document.getElementById('cd').value)) { G.applySettings(); map(); G.toast('Spielstand geladen'); } else document.getElementById('cm').textContent = 'Dieser Code passt nicht. Er beginnt mit TM1-.'; },
    weg: (_, b) => { if (b.dataset.s) { resetSave(); G.applySettings(); title(); } else { b.dataset.s = 1; b.textContent = 'Wirklich alles löschen? Noch einmal tippen'; } },
  });
}

// ---------- Pause, Ergebnis, Fundkiste ----------
export function pause(i, resume) { show('', {}); modal(`<h2>${TRACKS[i].name}</h2><div class="act" style="flex-direction:column;align-items:flex-start"><button class="sign" data-a="res">Weiterfahren</button><button class="btn" data-a="neu">Strecke neu starten</button><button class="btn hell" data-a="assist">Fahrhilfe: ${save.set.assist ? 'An' : 'Aus'}</button><button class="btn hell" data-a="map">Zur Karte</button></div>`, { res: () => { clear(); resume(); }, neu: () => { clear(); G.start(i); }, assist: () => { save.set.assist = !save.set.assist; store(); G.applySettings(); pause(i, resume); }, map: () => map(Math.floor(i / 6)) }, 'schmal'); }
export function result(r) {
  const i = r.track, next = i < 29; const l = G.limits(i); const tip = r.medal === 3 ? '' : r.medal === 2 || r.faults <= 3 ? `Gold: unter ${fmt(l.gold)}, ohne Sturz` : `Silber: unter ${fmt(l.silver)}, höchstens 3 Stürze`;
  show(`<div class="shade" style="background:#0c1f1c88"><div class="card"><div class="res">${medal(r.medal)}<div><h2>${TRACKS[i].name}</h2><div class="big">${fmt(r.time)}</div>${r.best ? '<b style="color:var(--rot);font-size:22px">Neue Bestzeit!</b>' : ''}</div></div><div class="facts"><span>Stürze <b>${r.faults}</b></span><span>Kristalle <b>${save.tracks[i].crystals.length} von 3</b></span>${r.flips ? `<span>Saltos <b>${r.flips}</b></span>` : ''}<span>Verdient <b>${r.coins} Taler</b></span>${l.vera ? `<span>Vera <b>${r.beatVera ? 'geschlagen' : fmt(l.vera)}</b></span>` : ''}</div>${tip ? `<p>${tip}</p>` : ''}
    ${r.quests.map(q => `<div class="qi fertig" style="margin-top:12px">${portrait(q.who)}<div><h3>Auftrag erfüllt: ${q.title}</h3><p>${nm(q.done)}</p>${reward(q.reward)}</div></div>`).join('')}${r.newBike ? `<div class="qi" style="margin-top:12px;background:var(--gelb)">${portrait('hedi')}<div><h3>${BIKES[r.newBike].name} ist fertig!</h3><p>Alle Teile sind da, ich habe sie zusammengeschraubt. Sie steht in der Werkstatt.</p></div></div>` : ''}
    <div class="act"><button class="sign" data-a="go">${r.chest ? 'Fundkiste öffnen' : next ? 'Weiter' : 'Zur Karte'}</button><button class="btn" data-a="neu">Noch einmal fahren</button></div></div></div>`, { neu: () => { clear(); G.start(i); }, go: () => { const on = () => scene('post' + i, () => map(next && !doneTrack(i + 1) ? Math.floor((i + 1) / 6) : Math.floor(i / 6))); if (r.chest) chest(on); else on(); } });
}
const KISTE = f => `<svg viewBox="0 0 120 110"><path d="M12 44h96v56H12z" fill="${f ? '#8f5c2e' : '#a8713a'}"/><path d="M12 44q0-30 48-30t48 30z" fill="#c08a4a"/><path d="M12 44h96v9H12z" fill="#6b4526"/><path d="M24 20v80M96 20v80" stroke="#f6bd16" stroke-width="9"/><rect x="49" y="42" width="22" height="25" rx="4" fill="#f6bd16"/><circle cx="60" cy="53" r="4" fill="#6b4526"/></svg>`;
function chest(then) {
  modal(`<h2>Fundkiste am Wegrand</h2><p style="margin-top:10px">Such dir eine aus.</p><div class="kis">${[0, 1, 2].map(k => `<button data-a="k:${k}" aria-label="Kiste ${k + 1}">${KISTE()}</button>`).join('')}</div><p id="km" style="font:800 30px/1.2 BC;min-height:40px;text-align:center" aria-live="polite"></p><div class="act" id="ka" hidden><button class="sign" data-a="on">Weiter</button></div>`, {
    k: (_, b) => { const bs = [...document.querySelectorAll('.kis button')]; if (bs.some(x => x.disabled)) return; bs.forEach(x => { x.disabled = true; if (x !== b) x.classList.add('weg'); }); const free = Object.keys(PAINTS).filter(p => !save.paints.includes(p) && !['orange', 'tuerkis', 'violett'].includes(p)); let t; if (free.length && Math.random() < 0.25) { const p = free[Math.floor(Math.random() * free.length)]; save.paints.push(p); t = `Eine Dose Lack: ${PN[p]}!`; } else { const c = 40 + Math.floor(Math.random() * 9) * 10; save.coins += c; t = `${c} Taler!`; } store(); play('coin'); document.getElementById('km').textContent = t; document.getElementById('ka').hidden = false; }, on: () => { document.querySelector('.shade')?.remove(); then(); },
  });
}
export const questList = () => QUESTS;
