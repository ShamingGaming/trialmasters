// Service Worker von Trialmasters: legt das ganze Spiel auf dem Gerät ab und
// startet es danach immer von dort. Ohne Internet, ohne Server.
//
// VERSION und DATEIEN nicht von Hand ändern. Nach jeder Änderung am Spiel:
//   node tests/sw-liste.mjs

// <LISTE> erzeugt von tests/sw-liste.mjs
const VERSION = '34-1a45f3f5';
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
  'img/logo-2.webp',
  'img/logo-3.webp',
  'img/logo-4.webp',
  'img/logo-5.webp',
  'img/logo-6.webp',
  'img/logo-7.webp',
  'img/logo-8.webp',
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
  'img/portrait-gast.webp',
  'img/portrait-hedi.webp',
  'img/portrait-kauz.webp',
  'img/portrait-mila.webp',
  'img/portrait-pit.webp',
  'img/portrait-rosa.webp',
  'img/portrait-selma.webp',
  'img/portrait-vera.webp',
  'img/portraits-rivalen.webp',
  'img/portraits-sonne.webp',
  'img/quer-sonne.glb',
  'img/quer.glb',
  'img/schlamm.jpg',
  'img/sonne-boden.jpg',
  'img/sonne-himmel.webp',
  'img/sonne.glb',
  'img/stein.jpg',
  'img/teil2.glb',
  'img/tiere.glb',
  'img/titelhuhn.webp',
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
// </LISTE>

// Der Ordnername gehört zum Speichernamen: Bei manchen Anbietern teilen sich
// mehrere Seiten eine Adresse und damit auch den Speicher.
const PRAEFIX = 'trialmasters:' + new URL('./', self.location).pathname + ':';
const SPEICHER = PRAEFIX + VERSION;

const STARTSEITE = new URL('./', self.location).href;
const BEKANNT = new Set(DATEIEN.map(d => new URL(d, self.location).href));

// Adresse ohne ?… und #…; index.html und der Ordner selbst sind dasselbe.
function schluessel(adresse) {
  const u = new URL(adresse, self.location);
  u.search = '';
  u.hash = '';
  return u.href === STARTSEITE + 'index.html' ? STARTSEITE : u.href;
}

// Holt eine Datei frisch vom Server, an allen Zwischenspeichern vorbei.
async function holen(adresse) {
  const antwort = await fetch(adresse + '?v=' + VERSION, { cache: 'reload', credentials: 'same-origin' });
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
  })());
});

// Das Spiel schaltet erst um, wenn auf „Neue Fassung laden“ getippt wird, und lädt sich dann sofort neu.
self.addEventListener('message', ereignis => { if (ereignis.data === 'umschalten') self.skipWaiting(); });

// Läuft erst, wenn das Spiel mit der alten Version geschlossen ist oder umgeschaltet wurde.
// So mischen sich nie alte und neue Dateien.
self.addEventListener('activate', ereignis => {
  ereignis.waitUntil((async () => {
    const namen = await caches.keys();
    await Promise.all(namen.filter(n => n.startsWith(PRAEFIX) && n !== SPEICHER).map(n => caches.delete(n)));
    await self.clients.claim();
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
  const adresse = schluessel(anfrage.url);
  if (!BEKANNT.has(adresse)) return;
  ereignis.respondWith(antworten(adresse));
  if (anfrage.mode === 'navigate') ereignis.waitUntil(auffuellen());
});

async function antworten(adresse) {
  const speicher = await caches.open(SPEICHER);
  const treffer = await speicher.match(adresse);
  if (treffer) return treffer;
  // Hat das iPad die Datei weggeräumt, wird sie nachgeladen und wieder abgelegt.
  const antwort = await holen(adresse);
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
}
