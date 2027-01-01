// Service Worker von Trialmasters: legt das ganze Spiel auf dem Gerät ab und
// startet es danach immer von dort. Ohne Internet, ohne Server.
//
// VERSION und DATEIEN nicht von Hand ändern. Nach jeder Änderung am Spiel:
//   node tests/sw-liste.mjs

// <LISTE> erzeugt von tests/sw-liste.mjs
const VERSION = '117-d15c5c5e';
const DATEIEN = [
  'css/gewinn.css',
  'css/style.css',
  'icons/app-180.png',
  'icons/app-192.png',
  'icons/app-512.png',
  'img/berge-0.webp',
  'img/berge-1.webp',
  'img/berge-2.webp',
  'img/berge-3.webp',
  'img/berge-4.webp',
  'img/berge-5.webp',
  'img/fahrer-banane.glb',
  'img/fahrer-frau.glb',
  'img/fahrer-hahn.glb',
  'img/fahrer-hund.glb',
  'img/fahrer-kaninchen.glb',
  'img/fahrer-katze.glb',
  'img/fahrer-krabbe.glb',
  'img/fahrer-kugelfisch.glb',
  'img/fahrer-shrimp.glb',
  'img/fahrer.glb',
  'img/finale.glb',
  'img/fund.glb',
  'img/fund6.glb',
  'img/gondel.glb',
  'img/holz.jpg',
  'img/karte-0.jpg',
  'img/karte-1.jpg',
  'img/karte-2.jpg',
  'img/karte-3.jpg',
  'img/karte-4.jpg',
  'img/karte-5.jpg',
  'img/karte-6.jpg',
  'img/karte-6b.jpg',
  'img/karte-flut.jpg',
  'img/karte-see.jpg',
  'img/karte-sturm.jpg',
  'img/karte-werk.jpg',
  'img/karten-7.jpg',
  'img/laub.jpg',
  'img/leben.glb',
  'img/leute-sonne.glb',
  'img/leute.glb',
  'img/logo-1.webp',
  'img/logo-10.webp',
  'img/logo-11.webp',
  'img/logo-2.webp',
  'img/logo-3.webp',
  'img/logo-4.webp',
  'img/logo-5.webp',
  'img/logo-6.webp',
  'img/logo-7.webp',
  'img/logo-8.webp',
  'img/logo-9.webp',
  'img/logo-finale.webp',
  'img/meister.webp',
  'img/modelle.glb',
  'img/motorrad.glb',
  'img/oben-0.jpg',
  'img/oben-1.jpg',
  'img/oben-2.jpg',
  'img/oben-3.jpg',
  'img/oben-4.jpg',
  'img/pokale.webp',
  'img/portrait-bruno.webp',
  'img/portrait-eben.webp',
  'img/portrait-fahrer-banane.webp',
  'img/portrait-fahrer-frau.webp',
  'img/portrait-fahrer-hahn.webp',
  'img/portrait-fahrer-hund.webp',
  'img/portrait-fahrer-kaninchen.webp',
  'img/portrait-fahrer-katze.webp',
  'img/portrait-fahrer-krabbe.webp',
  'img/portrait-fahrer-kugelfisch.webp',
  'img/portrait-fahrer-mann.webp',
  'img/portrait-fahrer-shrimp.webp',
  'img/portrait-fiete.webp',
  'img/portrait-gast.webp',
  'img/portrait-hedi.webp',
  'img/portrait-kati.webp',
  'img/portrait-kauz.webp',
  'img/portrait-mila.webp',
  'img/portrait-pit.webp',
  'img/portrait-rosa.webp',
  'img/portrait-samira.webp',
  'img/portrait-selma.webp',
  'img/portrait-vera.webp',
  'img/portrait-walter.webp',
  'img/portraits-rivalen.webp',
  'img/portraits-sonne.webp',
  'img/quer-sonne.glb',
  'img/quer.glb',
  'img/rasen-c.jpg',
  'img/schlamm.jpg',
  'img/sonne-boden.jpg',
  'img/sonne-himmel.webp',
  'img/sonne.glb',
  'img/stein.jpg',
  'img/teil2.glb',
  'img/tiere.glb',
  'img/titelhuhn.webp',
  'img/vorschau-10.webp',
  'img/vorschau-11.webp',
  'img/vorschau-9.webp',
  'img/wahrzeichen.glb',
  'img/wand-0.jpg',
  'img/wand-1.jpg',
  'img/wand-2.jpg',
  'img/wand-3.jpg',
  'img/wand-4.jpg',
  'img/wolken-0.webp',
  'img/wolken-1.webp',
  'img/wolken-2.webp',
  'img/wolken-3.webp',
  'img/wolken-4.webp',
  './',
  'js/main.js',
  'manifest.webmanifest',
  'ton/belohnung/anbauen.mp3',
  'ton/belohnung/gewinn-gross.mp3',
  'ton/belohnung/gewinn-klein.mp3',
  'ton/belohnung/gewinn-mittel.mp3',
  'ton/belohnung/gewinn-selten.mp3',
  'ton/belohnung/spannung.mp3',
  'ton/belohnung/stempel-voll.mp3',
  'ton/musik/dorf-1-lauern.mp3',
  'ton/musik/dorf-2-treiben.mp3',
  'ton/musik/dorf-3-finale.mp3',
  'ton/musik/gast-1-lauern.mp3',
  'ton/musik/gast-2-treiben.mp3',
  'ton/musik/gast-3-finale.mp3',
  'ton/musik/geschafft-gast.mp3',
  'ton/musik/geschafft-gross.mp3',
  'ton/musik/geschafft.mp3',
  'ton/musik/kessel-1-lauern.mp3',
  'ton/musik/kessel-2-treiben.mp3',
  'ton/musik/kessel-3-finale.mp3',
  'ton/musik/sonne-1-lauern.mp3',
  'ton/musik/sonne-2-treiben.mp3',
  'ton/musik/sonne-3-finale.mp3',
  'ton/musik/sturm-1-lauern.mp3',
  'ton/musik/sturm-2-treiben.mp3',
  'ton/musik/sturm-3-finale.mp3',
  'ton/musik/titel-gast.mp3',
  'ton/musik/titel.mp3',
  'ton/musik/werk-1-lauern.mp3',
  'ton/musik/werk-2-treiben.mp3',
  'ton/musik/werk-3-finale.mp3',
  'ton/stimmen.mp3',
  'trial/i1.json',
  'trial/i11.json',
  'trial/i13.json',
  'trial/i15.json',
  'trial/i17.json',
  'trial/i19.json',
  'trial/i21.json',
  'trial/i23.json',
  'trial/i25.json',
  'trial/i27.json',
  'trial/i29.json',
  'trial/i3.json',
  'trial/i303.json',
  'trial/i31.json',
  'trial/i319.json',
  'trial/i321.json',
  'trial/i323.json',
  'trial/i325.json',
  'trial/i327.json',
  'trial/i329.json',
  'trial/i33.json',
  'trial/i35.json',
  'trial/i39.json',
  'trial/i47.json',
  'trial/i5.json',
  'trial/i7.json',
  'trial/i9.json',
  'trial/normal1.jpg',
  'trial/normal11.jpg',
  'trial/normal13.jpg',
  'trial/normal15.jpg',
  'trial/normal17.jpg',
  'trial/normal19.jpg',
  'trial/normal21.jpg',
  'trial/normal23.jpg',
  'trial/normal25.jpg',
  'trial/normal27.jpg',
  'trial/normal29.jpg',
  'trial/normal3.jpg',
  'trial/normal303.jpg',
  'trial/normal31.jpg',
  'trial/normal319.jpg',
  'trial/normal321.jpg',
  'trial/normal323.jpg',
  'trial/normal325.jpg',
  'trial/normal327.jpg',
  'trial/normal329.jpg',
  'trial/normal33.jpg',
  'trial/normal35.jpg',
  'trial/normal39.jpg',
  'trial/normal47.jpg',
  'trial/normal5.jpg',
  'trial/normal7.jpg',
  'trial/normal9.jpg',
  'trial/trial.json',
  'trial/trial1.jpg',
  'trial/trial11.jpg',
  'trial/trial13.jpg',
  'trial/trial15.jpg',
  'trial/trial17.jpg',
  'trial/trial19.jpg',
  'trial/trial21.jpg',
  'trial/trial23.jpg',
  'trial/trial25.jpg',
  'trial/trial27.jpg',
  'trial/trial29.jpg',
  'trial/trial3.jpg',
  'trial/trial303.jpg',
  'trial/trial31.jpg',
  'trial/trial319.jpg',
  'trial/trial321.jpg',
  'trial/trial323.jpg',
  'trial/trial325.jpg',
  'trial/trial327.jpg',
  'trial/trial329.jpg',
  'trial/trial33.jpg',
  'trial/trial35.jpg',
  'trial/trial39.jpg',
  'trial/trial47.jpg',
  'trial/trial5.jpg',
  'trial/trial7.jpg',
  'trial/trial9.jpg',
  'vendor/barlow-condensed-latin-600-normal.woff2',
  'vendor/barlow-condensed-latin-800-normal.woff2',
  'vendor/barlow-latin-500-normal.woff2',
  'vendor/barlow-latin-700-normal.woff2',
  'vendor/lizenzen/LICENSE.txt',
  'vendor/lizenzen/barlow.txt',
  'vendor/lizenzen/three.txt',
  'vendor/planck.min.js',
  'vendor/three.min.js',
];
const PAKETE = {
  9: { marke: '325012ce', mb: 6.5, dateien: ['kap/9/fahrer-kati.glb', 'kap/9/karte-1.webp', 'kap/9/karte-2.webp', 'kap/9/leute.glb', 'kap/9/schief-1-lauern.mp3', 'kap/9/schief-2-treiben.mp3', 'kap/9/schief-3-finale.mp3', 'kap/9/schnurgerade.webp', 'kap/9/tiere.glb', 'kap/9/welt.glb'] },
  10: { marke: '1d2009dc', mb: 3.9, dateien: ['kap/10/boden-kai.webp', 'kap/10/boden-sand.webp', 'kap/10/boden-wal.webp', 'kap/10/boden-watt.webp', 'kap/10/karte-1.webp', 'kap/10/karte-2.webp', 'kap/10/leute.glb', 'kap/10/meer-1-lauern.mp3', 'kap/10/meer-2-treiben.mp3', 'kap/10/meer-3-finale.mp3', 'kap/10/spur-kai.webp', 'kap/10/spur-sand.webp', 'kap/10/spur-watt.webp', 'kap/10/tiere.glb', 'kap/10/wand-kai.webp', 'kap/10/wand-sand.webp', 'kap/10/wand-wal.webp', 'kap/10/welt.glb'] },
  11: { marke: 'b8b4d537', mb: 5.0, dateien: ['kap/11/boden-brunnen.webp', 'kap/11/boden-duene.webp', 'kap/11/boden-ebene.webp', 'kap/11/boden-markt.webp', 'kap/11/boden-salz.webp', 'kap/11/karte-1.webp', 'kap/11/karte-2.webp', 'kap/11/leute.glb', 'kap/11/sand-1-lauern.mp3', 'kap/11/sand-2-treiben.mp3', 'kap/11/sand-3-finale.mp3', 'kap/11/spur-brunnen.webp', 'kap/11/spur-duene.webp', 'kap/11/spur-ebene.webp', 'kap/11/spur-markt.webp', 'kap/11/spur-salz.webp', 'kap/11/tiere.glb', 'kap/11/wand-brunnen.webp', 'kap/11/wand-duene.webp', 'kap/11/wand-ebene.webp', 'kap/11/wand-markt.webp', 'kap/11/wand-salz.webp', 'kap/11/welt.glbz'] },
};
const GROSS = '014da1b1';
const EXKLUSIV = 'ff5422eb';
// </LISTE>

// Der Ordnername gehört zum Speichernamen: Bei manchen Anbietern teilen sich
// mehrere Seiten eine Adresse und damit auch den Speicher.
const PRAEFIX = 'trialmasters:' + new URL('./', self.location).pathname + ':';
const SPEICHER = PRAEFIX + VERSION;

// Schärfere Menübilder: nur die Größe, die dieses Gerät braucht, und erst wenn sie gebraucht wird. Ohne Netz und ohne Treffer bleibt das kleine Bild
const GROSSSPEICHER = PRAEFIX + 'gross-' + GROSS;
const STARTSEITE = new URL('./', self.location).href;
const GROSSORDNER = new URL('img/gross/', self.location).href;
const BEKANNT = new Set(DATEIEN.map(d => new URL(d, self.location).href));

// Kapitelpakete (kap/<Nummer>/): Sie werden nicht beim Start mitgeladen, sondern erst, wenn das Spiel danach fragt.
// Jedes hat seinen eigenen Speicher. Der bleibt bei einer neuen Fassung liegen, solange sich am Paket nichts geändert hat.
const PAKET = new Map(Object.entries(PAKETE).map(([nr, p]) => [nr, { nr, marke: p.marke, name: PRAEFIX + 'kapitel-' + nr + '-' + p.marke, dateien: p.dateien.map(d => new URL(d, self.location).href) }]));
const PAKETDATEI = new Map([...PAKET.values()].flatMap(p => p.dateien.map(d => [d, p])));

// Adresse ohne ?… und #…; index.html und der Ordner selbst sind dasselbe.
function schluessel(adresse) {
  const u = new URL(adresse, self.location);
  u.search = '';
  u.hash = '';
  return u.href === STARTSEITE + 'index.html' ? STARTSEITE : u.href;
}

// Holt eine Datei frisch vom Server, an allen Zwischenspeichern vorbei.
async function holen(adresse, marke = VERSION) {
  const antwort = await fetch(adresse + '?v=' + marke, { cache: 'reload', credentials: 'same-origin' });
  if (!antwort.ok) throw new Error(antwort.status + ' bei ' + adresse);
  if (!antwort.redirected) return antwort;
  // Umgeleitete Antworten lehnt der Browser beim Seitenstart ab, deshalb neu verpacken.
  return new Response(await antwort.blob(), { status: 200, headers: antwort.headers });
}

// Alles oder nichts: Fehlt eine Datei, bleibt die bisherige Version in Betrieb.
self.addEventListener('install', ereignis => {
  ereignis.waitUntil((async () => {
    const speicher = await caches.open(SPEICHER);
    try {
      await Promise.all([...BEKANNT].map(async a => speicher.put(a, await holen(a))));
    } catch (fehler) {
      await caches.delete(SPEICHER);
      throw fehler;
    }
    // Hat sich ein Paket geändert, das hier schon liegt, gleich das neue dazuholen. Klappt es nicht, kommt es später
    const namen = await caches.keys();
    for (const p of PAKET.values()) if (!namen.includes(p.name) && namen.some(n => n.startsWith(PRAEFIX + 'kapitel-' + p.nr + '-'))) await paketHolen(p).catch(() => {});
  })());
});

// Das Spiel schaltet erst um, wenn auf „Neue Fassung laden“ getippt wird, und lädt sich dann sofort neu.
// Dazu fragt das Spiel nach Kapitelpaketen: 'paket' (liegt es bereit?) und 'paketHolen' (bitte laden, mit Fortschritt von 0 bis 1).
self.addEventListener('message', ereignis => {
  const frage = ereignis.data, tor = ereignis.ports?.[0];
  if (frage === 'umschalten') { getippt = true; self.skipWaiting(); return; }
  const p = PAKET.get(String(frage?.nr));
  if (!tor || !frage?.was) return;
  if (!p) { tor.postMessage({ fertig: 1, da: true }); return; }
  if (frage.was === 'paket') ereignis.waitUntil(fehltIm(p).then(f => tor.postMessage({ fertig: 1, da: !f.length }), () => tor.postMessage({ fertig: 1, da: false })));
  if (frage.was === 'paketHolen') ereignis.waitUntil(paketHolen(p, teil => tor.postMessage({ teil })).then(() => tor.postMessage({ fertig: 1, da: true }), e => tor.postMessage({ fehler: String(e?.message || e) })));
});

async function fehltIm(p) {
  if (!await caches.has(p.name)) return [...p.dateien]; // eine Kopie, denn wer lädt, hakt darin ab
  const da = new Set((await (await caches.open(p.name)).keys()).map(a => a.url));
  return p.dateien.filter(a => !da.has(a));
}
// Lädt, was vom Paket noch fehlt, höchstens vier Dateien auf einmal. Was schon da ist, bleibt auch bei einem Abbruch da.
async function paketHolen(p, melde) {
  const offen = await fehltIm(p), speicher = await caches.open(p.name), alle = p.dateien.length;
  let fertig = alle - offen.length;
  melde?.(fertig / alle);
  await Promise.all([0, 1, 2, 3].map(async () => { for (let a; a = offen.shift();) { await speicher.put(a, await holen(a, p.marke)); melde?.(++fertig / alle); } }));
}

// Fassung 41 lädt nach dem Tipp spätestens nach 5 s neu, manchmal kurz bevor dieser Service Worker übernommen hat.
// Dann läuft noch das alte Spiel. So ein Fenster wird einmal neu geladen, aber nur nach dem Tipp und nur, wenn es sichtbar ist.
let getippt = false;
const ausNeuem = new Set();
function altesFensterNeuLaden() {
  setTimeout(async () => {
    for (const f of await self.clients.matchAll({ type: 'window' })) if (!ausNeuem.has(f.id) && f.visibilityState === 'visible') f.navigate(f.url).catch(() => {});
  }, 1500);
}

// Läuft erst, wenn das Spiel mit der alten Version geschlossen ist oder umgeschaltet wurde.
// So mischen sich nie alte und neue Dateien.
self.addEventListener('activate', ereignis => {
  ereignis.waitUntil((async () => {
    const namen = await caches.keys();
    await Promise.all(namen.filter(n => n.startsWith(PRAEFIX) && n !== SPEICHER && n !== GROSSSPEICHER && ![...PAKET.values()].some(p => p.name === n)).map(n => caches.delete(n)));
    await self.clients.claim();
    if (getippt) altesFensterNeuLaden();
  })());
});

self.addEventListener('fetch', ereignis => {
  const anfrage = ereignis.request;
  // Fremde Adressen werden abgewiesen. Ausnahme: die gemeinsame Bestenliste.
  const ziel = new URL(anfrage.url);
  if (ziel.protocol === 'https:' && /\.(firebaseio\.com|firebasedatabase\.app)$/.test(ziel.hostname)) return;
  if (ziel.protocol.startsWith('http') && ziel.origin !== self.location.origin) {
    ereignis.respondWith(Response.error());
    return;
  }
  if (anfrage.method !== 'GET') return;
  if (anfrage.mode === 'navigate' && ereignis.resultingClientId) ausNeuem.add(ereignis.resultingClientId);
  const adresse = schluessel(anfrage.url);
  const paket = PAKETDATEI.get(adresse);
  if (paket) { ereignis.respondWith(antworten(adresse, paket.name, paket.marke)); return; }
  if (adresse.startsWith(GROSSORDNER)) { ereignis.respondWith(antworten(adresse, GROSSSPEICHER, GROSS)); return; }
  if (!BEKANNT.has(adresse)) return;
  ereignis.respondWith(antworten(adresse));
  if (anfrage.mode === 'navigate') ereignis.waitUntil(auffuellen());
});

async function antworten(adresse, name = SPEICHER, marke) {
  const speicher = await caches.open(name);
  const treffer = await speicher.match(adresse);
  if (treffer) return treffer;
  // Hat das iPad die Datei weggeräumt, wird sie nachgeladen und wieder abgelegt.
  const antwort = await holen(adresse, marke);
  await speicher.put(adresse, antwort.clone()).catch(() => {});
  return antwort;
}

// Bei jedem Spielstart: fehlt etwas im Speicher, im Hintergrund alles Fehlende nachladen,
// auch Dateien, die gerade nicht gebraucht werden. Ohne Netz passiert hier einfach nichts.
async function auffuellen() {
  const speicher = await caches.open(SPEICHER);
  const vorhanden = new Set((await speicher.keys()).map(a => a.url));
  const fehlend = [...BEKANNT].filter(a => !vorhanden.has(a));
  await Promise.allSettled(fehlend.map(async a => speicher.put(a, await holen(a))));
  // Angefangene Kapitelpakete fertig laden
  for (const p of PAKET.values()) if (await caches.has(p.name)) await paketHolen(p).catch(() => {});
}
