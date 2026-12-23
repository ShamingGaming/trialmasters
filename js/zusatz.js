// Freiwillige Post nach dem ersten Zieleinlauf. after zählt wie in story.js ab 0.
export const BRIEFE = [
  {
    id: 'anschrift', after: 1, who: 'bruno', title: 'Für die Posttasche',
    text: 'Falls du Konrad triffst, {n}, gib ihm den Brief persönlich. Letztes Jahr hab ich die Einladung an die Station geschickt. Da hat er sie ordentlich ausgehängt und ist zu Hause geblieben.',
  },
  {
    id: 'rand', after: 4, who: 'mila', title: 'Unten links',
    text: 'Ich sollte für die Schule ein Tier in Bewegung fotografieren. Die Kuh hat sich den ganzen Vormittag nicht gerührt. Unten links fliegst du durchs Bild. Ich geb’s jetzt so ab.',
  },
  {
    id: 'breite', after: 8, who: 'rosa', title: 'Eine Frage an den Wirt',
    text: 'Bruno, fünfzig Zentimeter pro Gast hast du gesagt. Ich hab dich beim Knödelessen vermessen. Mit Ellbogen kommst du auf zweiundachtzig. Was davon soll ich weglassen?',
  },
  {
    id: 'eckplatz', after: 10, who: 'bruno', title: 'An die Tischlerei',
    text: 'Liebe Rosa, setz mich ans Eck. Dann ragt ein Ellbogen in den Gang. Auf der Seite trag ich sowieso die Teller vorbei.',
  },
  {
    id: 'legende', after: 13, who: 'selma', title: 'Zeichenerklärung',
    text: 'Auf der neuen Karte steht ein kleines Dreieck für einen Gipfel. Das große Dreieck am Bröckelsteg hat Bruno eingezeichnet. Dort gibt es angeblich den besten Nusskuchen der Grube. Ich prüfe das.',
  },
  {
    id: 'aushang', after: 17, who: 'vera', title: 'Berichtigung',
    text: 'An allen fünf Stationen hängt jetzt mein Aushang über Konrad. Den unten hab ich zweimal geschrieben. Beim ersten konnte man vom Weg aus meinen Namen nicht lesen.',
  },
  {
    id: 'platz', after: 20, who: 'pit', title: 'Suche Aushilfe',
    text: 'Eine Tuba ist frei für genau einen Walzer. Die tiefen Stellen hab ich eingekreist. Wer den Rest auslässt, kriegt von mir einen Fensterplatz bei der nächsten Probe.',
  },
  {
    id: 'hirsch', after: 23, who: 'selma', title: 'Standortwechsel',
    text: 'Meine Karte hängt. Den Hirsch wollte Bruno erst in die Küche hängen. Jetzt trägt er im Flur die Motorradhelme. Auch deinen, wenn du magst.',
  },
  {
    id: 'tasche', after: 27, who: 'hedi', title: 'Motor an',
    text: 'Als ich dir die Maschine gab, wollte ich bloß mal hören, wie sie beim Wegfahren klingt. Heute bin ich zum ersten Mal seit Jahren selbst wieder die Sturmkante rauf.',
  },
  {
    id: 'antwort', after: 29, who: 'kauz', title: 'An {n}, persönlich',
    text: 'Nächsten Sonntag fahr ich die erste Runde mit der Bahn. Wenn du vorn bei mir sitzen willst, klopf zweimal an die Scheibe. Ich hab schon einen zweiten Becher hier. Konrad',
  },
];

// Jeder Auftrag steht genau einmal in QUESTS. Sein Abschluss öffnet diese Szene.
export const NACHSPIEL = {
  b7: [
    ['bruno', 'Siehst du, Rosa? Frühstück für alle, mitten auf der Weide. Und kein Mensch braucht einen Tisch.'],
    ['rosa', 'Was glaubst du, worauf die Kanne steht?'],
    ['bruno', 'Na, auf dem flachen Stein.'],
    ['rosa', 'Und vier Beinen aus Lärche. Hab ich gestern drangeschraubt.'],
  ],
  v7: [
    ['vera', '„An den Eilkurier von Hochkessel.“ Hedi, wen von uns meinst du?'],
    ['hedi', 'Beide. Ich brauch zwei Leute, die mich sonntags mal ordentlich überholen. Allein gewöhn ich mir das Trödeln an.'],
    ['vera', 'Du nimmst Hedi links, {n}. Ich versuch’s rechts.'],
  ],
  p3: [
    ['pit', 'Rosa, noch einen? Ich kann jetzt sogar die Drehung.'],
    ['rosa', 'Schon. Aber diesmal drehst du dich auf deinen eigenen Schuhen.'],
    ['pit', 'Dann lieber linksrum. Rechtsrum spiel ich schon wieder mit dem Fuß den Takt.'],
  ],
};
