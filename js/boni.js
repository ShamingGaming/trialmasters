// Power-Ups, die man mit Talern kauft, und kurze Erklärungen zu allem, was neu auf der Strecke auftaucht
export const MAX_BONI = 3; // mehr Power-Ups in einer Fahrt: Der Highscore ist für diese Fahrt gesperrt
export const MAX_TASCHE = 3; // so viele passen von jeder Sorte in den Rucksack
const S = (inhalt, f) => `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="${f}"/>${inhalt}</svg>`;
export const BONI = {
  boost: { name: 'Boost', kurz: 'kräftiger Schub', preis: 60, text: 'Gibt dir anderthalb Sekunden lang kräftig Schub. Gut vor Schanzen, Loopings und steilen Hängen.', bild: S('<g transform="rotate(45 24 24)"><path d="M24 5c7 5 9 13 7 22H17C15 18 17 10 24 5z" fill="#fff"/><circle cx="24" cy="17" r="3.600" fill="#e2542b"/><path d="M16.500 19 10 28l6.800-1.500zM31.500 19l6.500 9-6.800-1.500z" fill="#fff"/><path d="M19.500 29h9L24 42z" fill="#ffd65a"/></g>', '#e2542b') },
  lupe: { name: 'Zeitlupe', kurz: 'alles läuft langsamer', preis: 50, text: 'Alles läuft fünf Sekunden lang halb so schnell. Gut für Wippen und Steinschlag.', bild: S('<path d="M14 9h20v5l-8 10 8 10v5H14v-5l8-10-8-10z" fill="#fff"/><path d="M19 35l5-5 5 5z" fill="#2f7fb8"/>', '#2f7fb8') },
  engel: { name: 'Schutzengel', kurz: 'fängt einen Sturz ab', preis: 80, text: 'Fängt deinen nächsten Sturz ab. Er wird nicht gezählt, du fährst gleich weiter.', bild: S('<ellipse cx="24" cy="10" rx="8" ry="2.700" fill="none" stroke="#ffe08a" stroke-width="2.600"/><path d="M23 38C9 36 5 25 7 15c6 1 13 6 16 13zM25 38c14-2 18-13 16-23-6 1-13 6-16 13z" fill="#fff"/><circle cx="24" cy="20" r="4.500" fill="#fff"/>', '#7a5ab8') },
  magnet: { name: 'Kristallmagnet', kurz: 'zieht Kristalle an', preis: 50, text: 'Zieht bis zum Ziel alle Bergkristalle in deiner Nähe an.', bild: S('<path d="M12 11h8v15a4 4 0 0 0 8 0V11h8v15a12 12 0 0 1-24 0z" fill="#fff"/><path d="M12 11h8v6h-8zM28 11h8v6h-8z" fill="#59e0ef"/>', '#c9242b') },
};
// text: vor dem Start, wenn es auf der Strecke zum ersten Mal vorkommt. kurz: direkt davor
export const TIPPS = {
  loop: { name: 'Looping', text: 'Mit Schwung hinein und die ganze Runde auf dem Gas bleiben.', kurz: 'Vollgas und drauf bleiben!' },
  fels: { name: 'Steinschlag', text: 'Fällt etwas herunter, vorher bremsen und warten. Dann drüberfahren.', kurz: 'Bremsen und warten, dann drüber!' },
  baum: { name: 'Fallender Baum', text: 'Er kippt vor dir auf den Weg. Bremsen, danach langsam drüber.', kurz: 'Bremsen! Der Baum fällt.' },
  bruecke: { name: 'Zugbrücke', text: 'Sie senkt sich, sobald du kommst. Vorher anhalten.', kurz: 'Anhalten, bis sie unten ist!' },
  spreng: { name: 'Sprengung', text: 'An der rot-weißen Linie anhalten. Bei null fliegt die Sperre weg.', kurz: 'An der Linie anhalten!' },
  kugel: { name: 'Riesenkugel', text: 'Sie rollt hinter dir her. Gas geben und nicht stehen bleiben.', kurz: 'Hinter dir! Gas geben!' },
  schub: { name: 'Sprengschanze', text: 'Sie schleudert dich über die Lücke. In der Luft gerade halten.', kurz: 'Festhalten, gleich geht’s hoch!' },
  einsturz: { name: 'Er sprengt die Brücke', text: 'Sie fliegt vor dir in die Luft. Mit Schwung über die Schanze, dann fliegst du durch den Rauch.', kurz: 'Gas geben und springen!' },
  funken: { name: 'Blaue Funken', text: 'Er lässt sie auf dem Weg liegen. Wer darüberrollt, bekommt einen Schub.', kurz: 'Drüberrollen gibt Schub!' },
  bohle: { name: 'Schwankende Brücke', text: 'Sie gibt nach und schaukelt. Gleichmäßig am Gas bleiben.', kurz: 'Sie schwankt. Ruhig am Gas bleiben!' },
};
