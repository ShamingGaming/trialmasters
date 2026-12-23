// Figuren, Geschichte und Aufträge
export const PEOPLE = {
  hedi: { name: 'Hedi Falk', job: 'Werkstattchefin', bg: '#e9b949' },
  bruno: { name: 'Bruno Knödler', job: 'Hüttenwirt', bg: '#d98e5f' },
  mila: { name: 'Mila', job: 'Schülerin mit Kamera', bg: '#7cc3b6' },
  selma: { name: 'Dr. Selma Quarz', job: 'Geologin', bg: '#9db7dd' },
  vera: { name: 'Vera Blitz', job: 'Eilkurier', bg: '#e47a86' },
  kauz: { name: 'Konrad Kauz', job: 'Einsiedler', bg: '#8fa08a' },
};

// Eigene Porträts als SVG
const face = skin => `<path d="M34 118q-20 4-24 34h100q-4-30-24-34l-10-14H44z" fill="var(--cl)"/><rect x="50" y="84" width="20" height="28" rx="9" fill="${skin}"/><ellipse cx="60" cy="66" rx="25" ry="29" fill="${skin}"/>`;
const eyes = (c = '#27221f') => `<circle cx="51" cy="66" r="2.9" fill="${c}"/><circle cx="69" cy="66" r="2.9" fill="${c}"/>`;
const smile = '<path d="M51 79q9 8 18 0" fill="none" stroke="#8a3b2f" stroke-width="2.6" stroke-linecap="round"/>';
const nose = '<path d="M60 67q4 6-1 7" fill="none" stroke="#0003" stroke-width="2.2" stroke-linecap="round"/>';
const ART = {
  hedi: ['#35607f', `<path d="M30 70q-6-40 30-42 36 2 30 42l-4 14H34z" fill="#e9e6df"/><circle cx="60" cy="24" r="13" fill="#e9e6df"/>${face('#efc19c')}<path d="M35 60q4-24 27-24 21 0 24 24-10-14-26-13-16 0-25 13z" fill="#f4f1ea"/>${eyes()}<g fill="none" stroke="#c8322b" stroke-width="2.6"><circle cx="51" cy="66" r="7.5"/><circle cx="69" cy="66" r="7.5"/></g>${nose}${smile}<path d="M40 122l8 28M80 122l-8 28" stroke="#f4b400" stroke-width="5"/>`],
  bruno: ['#f3efe4', `${face('#eab08c')}<path d="M35 72q-2 38 25 38t25-38q-6 6-12 6-13-5-26 0-6 0-12-6z" fill="#7a4526"/><path d="M50 82q10 6 20 0" fill="none" stroke="#f7d9c8" stroke-width="3" stroke-linecap="round"/>${eyes()}<path d="M44 58q6-4 12-1M64 57q6-3 12 1" stroke="#7a4526" stroke-width="3.4" stroke-linecap="round" fill="none"/>${nose}<path d="M36 50q-6-22 10-24 4-12 18-9 16-3 18 10 12 4 4 23z" fill="#fff"/><rect x="36" y="44" width="48" height="9" rx="3" fill="#dcd6c6"/><path d="M48 118l12 14 12-14" fill="#c8322b"/>`],
  mila: ['#f4b400', `<path d="M32 60q-12 34 0 44M88 60q12 34 0 44" stroke="#5a3320" stroke-width="13" stroke-linecap="round" fill="none"/>${face('#d79a72')}<path d="M34 62q0-30 26-30t26 30q-12-16-28-13-14 0-24 13z" fill="#5a3320"/>${eyes()}<circle cx="44" cy="75" r="4" fill="#e0785e66"/><circle cx="76" cy="75" r="4" fill="#e0785e66"/>${nose}<path d="M50 78q10 12 20 0z" fill="#fff" stroke="#8a3b2f" stroke-width="2"/><rect x="38" y="122" width="44" height="26" rx="5" fill="#2b2f36"/><circle cx="60" cy="135" r="9" fill="#87b8cf" stroke="#e9e6df" stroke-width="3"/>`],
  selma: ['#5c7a4a', `<path d="M31 74q-8-46 29-46t29 46l3 26H28z" fill="#1f1a1c"/>${face('#8d5a3c')}<path d="M36 58q2-20 24-20t24 20q-16-12-48 0z" fill="#1f1a1c"/><path d="M28 46q32-26 64 0l6 5H22z" fill="#d8b26a"/><path d="M38 40q2-20 22-20t22 20z" fill="#e6c27c"/>${eyes('#120d0c')}<g fill="none" stroke="#e9e6df" stroke-width="2.2"><rect x="43" y="60" width="15" height="12" rx="4"/><rect x="62" y="60" width="15" height="12" rx="4"/></g>${nose}${smile}<path d="M86 128l8-14 8 14-8 12z" fill="#59e0ef"/>`],
  vera: ['#1d2430', `<path d="M36 56q-8-32 26-32 36 0 26 40l10 20-22-8z" fill="#c43a24"/>${face('#f3cdb4')}<path d="M35 64q-2-32 28-32 25 2 23 30-8-14-24-16-10 12-27 18z" fill="#d8472c"/>${eyes('#2b6b4a')}<path d="M44 59l12 3M76 59l-12 3" stroke="#8c2a18" stroke-width="3" stroke-linecap="round"/>${nose}<path d="M52 80q9 4 17-3" fill="none" stroke="#a02b2b" stroke-width="3" stroke-linecap="round"/><path d="M66 118l-14 18h10l-6 16 18-22H64l8-12z" fill="#f4d000"/>`],
  kauz: ['#5b4a3a', `${face('#d9b194')}<path d="M34 68q-10 62 26 66 36-4 26-66-6 12-14 11-12-5-24 0-8 1-14-11z" fill="#cfcac0"/><path d="M50 84q10 5 20 0" fill="none" stroke="#7d6b60" stroke-width="3" stroke-linecap="round"/>${eyes()}<path d="M41 57q8-7 16 0M63 57q8-7 16 0" stroke="#e9e6df" stroke-width="5" stroke-linecap="round" fill="none"/>${nose}<path d="M32 52q0-28 28-28t28 28z" fill="#3e5a4c"/><rect x="29" y="48" width="62" height="9" rx="4" fill="#2f463b"/><path d="M60 24q12-16 20-14-2 12-14 16z" fill="#c8322b"/>`],
};
export const portrait = id => `<svg viewBox="0 0 120 150" class="por" style="background:${PEOPLE[id].bg};--cl:${ART[id][0]}" role="img" aria-label="${PEOPLE[id].name}">${ART[id][1]}</svg>`;

// Szenen vor (pre) oder nach (post) einer Strecke. {n} = Name des Spielers
export const SCENES = {
  pre0: [['hedi', 'Da bist du ja, {n}! Ich bin Hedi. Mir gehört die Werkstatt hier unten in Hochkessel.'], ['hedi', 'Seit der Sturmnacht steht die alte Kesselbahn still. Aus jeder Station fehlt das Antriebsrad. Die Hütten oben sind abgeschnitten.'], ['bruno', 'Und meine Gäste löffeln seit drei Tagen dieselbe Suppe! Wir brauchen jemanden, der mit dem Motorrad da hochkommt.'], ['hedi', 'Rechts gibst du Gas, links verlagerst du dein Gewicht. Nach vorn lehnen, wenn das Vorderrad steigt. Den Rest zeigt dir der Berg.']],
  post0: [['hedi', 'Na also, das sitzt ja schon! Die gelben Wegweiser sind deine Kontrollpunkte. Wenn du stürzt, geht es dort sofort weiter.'], ['mila', 'Ich hab alles gefilmt! Wenn du mal einen Salto machst, sag vorher Bescheid!']],
  pre2: [['hedi', 'Am Bach fehlt die Brücke. Nimm Schwung, und in der Luft bleibst du ruhig. Beide Räder zusammen aufsetzen, dann passiert nichts.']],
  pre4: [['selma', 'Quarz, Doktor Selma Quarz. Ich vermesse den Berg. Die Bergkristalle auf deinem Weg, könntest du mir die einsammeln?'], ['selma', 'Es sind drei auf jeder Strecke. Sie singen ganz leise, wenn man genau hinhört.']],
  pre5: [['vera', 'Aha, die Konkurrenz. Vera Blitz, Eilkurier. Ich bin schon oben, bevor du den Helm zu hast.'], ['hedi', 'Lass dich nicht ärgern, {n}. In der Talstation liegt vielleicht ein Hinweis auf die Räder.']],
  post5: [['hedi', 'Das Rad der Talstation! Es lag sauber eingefettet hinter dem Schuppen. Merkwürdig. Welcher Dieb fettet denn seine Beute ein?'], ['bruno', 'Ein ordentlicher. Weiter oben am Sägewerk wurde nachts Licht gesehen.']],
  pre6: [['mila', 'Der Wald ist das Beste! Überall Stämme und Wippen. Auf der Wippe erst langsam, dann kippt sie von allein.']],
  pre8: [['bruno', 'Die Fässer da sind leer. Leider. Fahr ruhig drüber, aber nimm die Nase hoch.']],
  pre11: [['vera', 'Ich hab das Licht auch gesehen. Eine Laterne, die den Berg hinaufwandert. Ich krieg raus, wer das ist, und zwar vor dir.']],
  post11: [['hedi', 'Rad Nummer zwei, wieder eingefettet, und diesmal lag ein Zettel dabei: „Nicht einbauen! K. K.“'], ['selma', 'K. K.? In der Kupfergrube hat früher ein Konrad gearbeitet. Ein Stationswärter, glaube ich.']],
  pre12: [['selma', 'Vorsicht in der Grube. Bretter mit rotem Rand sind morsch. Sie halten genau so lange, wie du nicht stehen bleibst.']],
  pre15: [['hedi', 'Zu meiner Zeit bin ich über den Schacht gesprungen. Mit einer Maschine, die älter war als ich. Anlauf, Gewicht nach hinten, fliegen.']],
  pre17: [['vera', 'Hör mal, {n}. Ich hab da oben einen alten Mann gesehen. Er hat das Tragseil abgeleuchtet, Meter für Meter. Das sah nicht nach einem Dieb aus.']],
  post17: [['kauz', 'Halt. Lass das Rad liegen, wo es ist. Ich bin Konrad Kauz, vierzig Jahre Wärter der Kesselbahn.'], ['kauz', 'Das Tragseil ist angerissen. Ich habe es allen gesagt, dreimal. Keiner wollte zuhören. Also habe ich die Räder ausgebaut, bevor jemand einsteigt.'], ['hedi', 'Konrad … du hast den Leuten das Leben gerettet. Und wir haben dich für einen Dieb gehalten.']],
  pre18: [['kauz', 'Oben am Eissee liegt ein Ersatzseil, noch vom alten Bauleiter. Auf dem Eis nur sanft Gas geben. Wer dreht, der rutscht.']],
  pre21: [['bruno', 'Die Staumauer! Oben im Wärterhaus haben sie noch meinen guten Käse. Falls du zufällig vorbeikommst.']],
  pre23: [['vera', 'Ich fahre die Seilwinde hoch, du das Spleißwerkzeug. Zusammen sind wir schneller. Aber verrat das keinem.']],
  post23: [['kauz', 'Das Seil ist gut. Jetzt fehlt nur noch das Rad der Gipfelstation. Das habe ich selbst dort oben versteckt, in der schlimmsten Nacht.'], ['mila', 'Und in drei Tagen ist Lichterfest! Schaffen wir das bis dahin?']],
  pre24: [['kauz', 'Der Grat verzeiht wenig, aber er ist ehrlich. Die kleinen Lastgondeln laufen noch. Warte, bis sie da ist, dann fahr ruhig auf.']],
  pre27: [['hedi', 'An der Sturmkante hab ich 1974 den Pokal geholt. Er steht noch bei mir im Regal, gleich neben den Schrauben.']],
  pre29: [['kauz', 'Das letzte Stück. Das ganze Tal schaut herauf, {n}.'], ['vera', 'Ich warte oben. Diesmal wirklich nur, um dir die Hand zu geben.']],
  post29: [['kauz', 'Rad sitzt. Seil sitzt. Hedi, leg den Hebel um!'], ['hedi', 'Kesselbahn … fährt! Nach all den Nächten, sie fährt!'], ['bruno', 'Die erste Gondel bringt Suppe hoch und Gäste runter. Heute geht alles aufs Haus!'], ['mila', 'Schau, die Lichter im Tal. Das ist wegen dir, {n}!'], ['hedi', 'Der Berg bleibt offen, solange du willst. Es gibt immer noch eine bessere Linie. Danke, {n}.']],
};

const q = (id, who, after, title, text, goal, reward, done) => ({ id, who, after, title, text, goal, reward, done });
// after: Strecke, die geschafft sein muss (-1 = von Anfang an)
export const QUESTS = [
  q('h1', 'hedi', -1, 'Die erste Runde', 'Bring die Post über die Talwiesen: Schaffe „Erste Post“.', { t: 'finish', track: 0 }, { coins: 120 }, 'Trocken und vollständig. Du bist eingestellt.'),
  q('b1', 'bruno', 0, 'Milch, keine Butter', 'Fahr die Milch über die „Kuhweide“, höchstens 3 Stürze, sonst ist sie Butter.', { t: 'faults', track: 1, n: 3 }, { coins: 150, part: 'gams' }, 'Noch flüssig! Hier, ein Kettenrad, das lag im Keller.'),
  q('m1', 'mila', 1, 'Auf einem Rad', 'Fahr 8 Meter nur auf dem Hinterrad. Ich filme!', { t: 'wheelie', n: 8 }, { coins: 150 }, 'Das wird das Titelbild!'),
  q('h2', 'hedi', 2, 'Saubere Arbeit', 'Hol dir 3 Silbermedaillen oder besser.', { t: 'medals', lvl: 2, n: 3 }, { coins: 250, part: 'gams' }, 'Du hast ein Gefühl dafür. Das kann man nicht kaufen.'),
  q('s1', 'selma', 3, 'Singende Steine', 'Sammle 9 Bergkristalle.', { t: 'crystals', n: 9 }, { coins: 200, part: 'gams' }, 'Wunderschön. Ich habe dafür einen Vergaser. Fragen Sie nicht, woher.'),
  q('v1', 'vera', 5, 'Wer bremst, verliert', 'Schlag meine Zeit auf „Mühlenhang“.', { t: 'ghost', track: 4 }, { coins: 300, part: 'gams' }, 'Glück gehabt. Gegenwind.'),
  q('b2', 'bruno', 5, 'Die Suppe!', 'Bring einen Topf Suppe über „Talstation“. Höchstens 2 Stürze.', { t: 'faults', track: 5, n: 2 }, { coins: 200, paint: 'orange' }, 'Fast voll! Der Farbtopf hier war mal für den Zaun.'),
  q('m2', 'mila', 6, 'Kopfüber', 'Mach einen Salto, egal wo, und lande ihn.', { t: 'flips', n: 1 }, { coins: 250 }, 'Ich hab gekreischt. Man hört es auf dem Video.'),
  q('h3', 'hedi', 7, 'Gleichgewicht', 'Schaffe „Wippensteg“ mit höchstens 2 Stürzen.', { t: 'faults', track: 7, n: 2 }, { coins: 220, part: 'gams' }, 'Ruhig wie ein Uhrwerk. Dieses Teil habe ich lange aufgehoben.'),
  q('b3', 'bruno', 8, 'Volle Fässer', 'Fahr die „Fassparade“ mit höchstens 2 Stürzen. Diesmal sind sie voll.', { t: 'faults', track: 8, n: 2 }, { coins: 240, part: 'wuehler' }, 'Kein Tropfen daneben. Der Traktorkolben ist für dich.'),
  q('s2', 'selma', 9, 'Probenkiste', 'Sammle insgesamt 24 Bergkristalle.', { t: 'crystals', n: 24 }, { coins: 300, part: 'wuehler' }, 'Die Kiste ist voll. Und die Theorie stimmt!'),
  q('m3', 'mila', 10, 'Luftpost', 'Bleib 1,5 Sekunden am Stück in der Luft.', { t: 'air', n: 1.5 }, { coins: 250, paint: 'tuerkis' }, 'Du bist geflogen. Richtig geflogen!'),
  q('v2', 'vera', 11, 'Zweite Runde', 'Schlag meine Zeit auf „Holzweg“.', { t: 'ghost', track: 6 }, { coins: 350, part: 'wuehler' }, 'Na gut. Der Auspuff hier passt mir eh nicht.'),
  q('h4', 'hedi', 11, 'Waldmeister', 'Hol auf 5 Strecken Gold.', { t: 'medals', lvl: 3, n: 5 }, { coins: 400 }, 'Fünf Mal Gold. Ich hab damals zwei Sommer gebraucht.'),
  q('b4', 'bruno', 13, 'Pfannkuchen-Express', 'Fahr den „Bröckelsteg“ mit höchstens 2 Stürzen, solange die Pfannkuchen warm sind.', { t: 'faults', track: 13, n: 2 }, { coins: 280, part: 'wuehler' }, 'Noch warm! Und sogar noch rund!'),
  q('m4', 'mila', 14, 'Doppelt hält besser', 'Lande 2 Saltos in einer einzigen Fahrt.', { t: 'flipsRun', n: 2 }, { coins: 350 }, 'Meine ganze Klasse will jetzt ein Motorrad.'),
  q('s3', 'selma', 16, 'Kupferader', 'Sammle insgesamt 42 Bergkristalle.', { t: 'crystals', n: 42 }, { coins: 400, part: 'wuehler' }, 'So viel Kupfer im Quarz! Das Teil hier lag im Stollen, es passt sicher irgendwo.'),
  q('v3', 'vera', 17, 'Unter Tage', 'Schlag meine Zeit auf „Lorenweg“.', { t: 'ghost', track: 12 }, { coins: 400, part: 'falke' }, 'Du wirst mir langsam unheimlich.'),
  q('k1', 'kauz', 18, 'Ruhige Hand', 'Schaffe „Glatteis“ mit höchstens 2 Stürzen.', { t: 'faults', track: 18, n: 2 }, { coins: 300, part: 'falke' }, 'Hm. Du hörst dem Berg zu. Das tun wenige.'),
  q('m5', 'mila', 20, 'Akrobatin gesucht', 'Fahr 20 Meter am Stück auf dem Hinterrad.', { t: 'wheelie', n: 20 }, { coins: 350 }, 'Zwanzig Meter! Ich hab nachgemessen. Mit Schritten.'),
  q('b5', 'bruno', 21, 'Der gute Käse', 'Hol den Käse von der „Staumauer“. Höchstens 3 Stürze, er ist empfindlich.', { t: 'faults', track: 21, n: 3 }, { coins: 320, paint: 'violett' }, 'Er riecht, wie er riechen soll. Du jetzt leider auch.'),
  q('s4', 'selma', 22, 'Eiskristalle', 'Sammle insgesamt 60 Bergkristalle.', { t: 'crystals', n: 60 }, { coins: 450, part: 'falke' }, 'Jetzt singen sie im Chor. Hören Sie?'),
  q('v4', 'vera', 23, 'Auf Augenhöhe', 'Schlag meine Zeit auf „Schneeschanze“.', { t: 'ghost', track: 19 }, { coins: 450, part: 'falke' }, 'Verdient. Ganz ohne Gegenwind.'),
  q('h5', 'hedi', 23, 'Meisterklasse', 'Hol auf 12 Strecken Gold.', { t: 'medals', lvl: 3, n: 12 }, { coins: 600 }, 'Ich räume ein Fach im Regal frei. Neben meinem Pokal.'),
  q('k2', 'kauz', 25, 'Letzte Kontrolle', 'Fahr die „Gondelfahrt“ mit höchstens 3 Stürzen und schau dir das Seil an.', { t: 'faults', track: 25, n: 3 }, { coins: 400, part: 'falke' }, 'Das Seil hält. Nimm das hier, es war in der Winde. Pass auf dich auf.'),
  q('m6', 'mila', 26, 'Der große Film', 'Lande insgesamt 15 Saltos.', { t: 'flips', n: 15 }, { coins: 500 }, 'Mein Film ist fertig. Du bist in jeder Szene.'),
  q('b6', 'bruno', 28, 'Festessen', 'Bring das Festessen über „Polarlicht“. Höchstens 3 Stürze.', { t: 'faults', track: 28, n: 3 }, { coins: 450 }, 'Das Lichterfest ist gerettet!'),
  q('v5', 'vera', 29, 'Das letzte Rennen', 'Schlag meine Zeit auf „Gipfelstation“.', { t: 'ghost', track: 29 }, { coins: 800 }, 'Du bist schneller als ich. Jetzt ist es raus. Kaffee?'),
  q('s5', 'selma', 29, 'Alle neunzig', 'Finde jeden Bergkristall im ganzen Tal.', { t: 'crystals', n: 90 }, { coins: 1000 }, 'Alle neunzig. Ich benenne den schönsten nach Ihnen, {n}.'),
  q('h6', 'hedi', 29, 'Der Pokal', 'Hol auf allen 30 Strecken Gold.', { t: 'medals', lvl: 3, n: 30 }, { coins: 2000 }, 'Nimm ihn. Meinen Pokal. Er gehört jetzt dir, {n}.'),
];
export const PARTS_NEEDED = { murmel: 0, gams: 4, wuehler: 4, falke: 4 };
export const BIKE_TEXT = {
  murmel: 'Hedis alte Werkstattmaschine. Gutmütig und unkaputtbar.',
  gams: 'Leicht und wendig. Dreht in der Luft besonders willig.',
  wuehler: 'Beißt sich fest, wo andere durchdrehen. Stark am Hang.',
  falke: 'Schnell und direkt. Für alle, die Vera ärgern wollen.',
};
