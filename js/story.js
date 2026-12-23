// Figuren, Geschichte und Aufträge
export const PEOPLE = {
  hedi: { name: 'Hedi Falk', job: 'Werkstattchefin', bg: '#e9b949' },
  bruno: { name: 'Bruno Knödler', job: 'Hüttenwirt', bg: '#d98e5f' },
  mila: { name: 'Mila', job: 'Schülerin mit Kamera', bg: '#7cc3b6' },
  selma: { name: 'Dr. Selma Quarz', job: 'Geologin', bg: '#9db7dd' },
  vera: { name: 'Vera Blitz', job: 'Eilkurier', bg: '#e47a86' },
  kauz: { name: 'Konrad Kauz', job: 'Einsiedler', bg: '#8fa08a' },
  rosa: { name: 'Rosa Ried', job: 'Tischlerin am Sägewerk', bg: '#efb47e' },
  pit: { name: 'Pit Auer', job: 'Wärter der Staumauer', bg: '#91cbdc' },
  gast: { name: 'Der Gast', job: 'Startnummer 1', bg: '#3b4152' }, // seinen Namen kennt noch niemand
};

// Porträts, selbst in Blender gebaut (werkzeug/portraets)
export const portrait = id => `<img class="por" src="img/portrait-${id}.webp" alt="${PEOPLE[id].name}" style="background:${PEOPLE[id].bg}" draggable="false">`;

// Szenen vor und nach der Fahrt. Strecken zählen ab 0.
export const SCENES = {
  // Rosas Schanzen und die langen Touren
  'neu-schanze': [
    ['hedi', 'Siehst du das Schild an der Scheune? „Rosas Schanze“. Rosa vom Sägewerk baut in jeder Gegend eine. Aus Übermut.'],
    ['hedi', 'Für die Post musst du da nicht rüber. Aber wer drüber fliegt, kriegt von ihr was auf den Helm.'],
  ],
  'neu-tour': [
    ['bruno', 'Bis hierher war’s immer nur ein Sprung ums Eck. Es gibt auch die große Runde. Da kannst du richtig fahren.'],
    ['bruno', 'In jeder Gegend eine, und unterwegs sind genug Kontrollpunkte. Eil dich nicht. Die Suppe bleibt warm.'],
  ],
  leicht: [
    ['mila', 'Halt mal. Den hab ich am Bach gefunden. Merkst du’s? In seiner Nähe wiegt alles fast nichts.'],
    ['mila', 'Steck ihn unter den Sattel und spring. Ich zähl die Saltos mit.'],
  ],
  pre100: [['mila', 'Über die Heurampe aufs Dach und dann laufen lassen. Ich film von unten.']],
  post100: [
    ['mila', 'So lange war hier noch keiner in der Luft. Ich hab mitgezählt.'],
    ['bruno', 'Das war mein Scheunendach.'],
  ],
  pre101: [['rosa', 'Das Dach hält, das hab ich selbst gebaut. Oben nicht bremsen, unten Vollgas.']],
  post101: [['rosa', 'Sauber. Zwei Bretter sind hin. Die zieh ich dir nicht ab.']],
  pre102: [['rosa', 'Der alte Bagger rührt sich seit dreißig Jahren nicht. Den Arm rauf, drüben runter. Schwung brauchst du vorher.']],
  post102: [['selma', 'Ich habe die Flughöhe gemessen. Und dann noch einmal, weil ich es nicht geglaubt habe.']],
  pre103: [['pit', 'Der Dampfer ist beim ersten Frost festgefroren. Aufs Deck darf sonst keiner. Heute bin ich grad nicht da.']],
  post103: [['pit', 'Der Kapitän kommt erst im Frühjahr wieder. So lange passt du auf seine Mütze auf.']],
  pre104: [['rosa', 'Über die Kuppel von der alten Sternwarte. Das ist meine letzte Schanze. Höher geht’s bei uns nicht.']],
  post104: [
    ['rosa', 'Ich hab nicht hingeschaut. Bist du heil?'],
    ['mila', 'Ich hab hingeschaut. Das kommt in den Film. In voller Länge.'],
  ],
  // Talwiesen
  pre0: [
    ['hedi', 'Da bist du ja, {n}. Die Maschine gehört mir. Die Post auf dem Sitz gehört dir.'],
    ['hedi', 'Seit dem Sturm steht die Kesselbahn. Fünf Stationen in Hochkessel, an jeder fehlt das Antriebsrad.'],
    ['bruno', 'Bring die Einladungen zu den Hütten rauf. Zum Lichterfest sitzen wir alle an einem Tisch. Irgendwie.'],
  ],
  post0: [
    ['mila', 'Darf ich dich für meinen Film aufnehmen? Mit dem Motorrad. Ohne hab ich dich schon.'],
    ['hedi', 'Mila, film mal die Nabe. Wer klaut ein Rad und dreht danach alle Schrauben wieder rein?'],
  ],
  pre1: [['bruno', 'Die Milch von der Weide ist für mich. Konrads Einladung gibst du ihm persönlich. Such ihn da, wo’s zieht.']],
  pre2: [
    ['hedi', 'Drüben am Bach hängt ein Fetzen Stoff am Zaun. Bring den mal mit. Für die Lücken holst du vor den Schanzen Schwung.'],
  ],
  post3: [
    ['mila', 'Den Fetzen kenn ich! Auf meiner Aufnahme vom Heuwagen hängt er noch an einer Jacke. Siehst du den gelben Blitz?'],
    ['bruno', 'Vera vom Eilkurier. Die hätte die Bergpost gern für sich. Ohne Bahn wär das ein hübsches Geschäft.'],
  ],
  pre4: [
    ['selma', 'Sammelst du mir am Mühlenhang Bergkristalle? Drei pro Strecke. Ich zeichne Bruno eine Karte.'],
    ['bruno', 'Diesmal mit Wegen, Frau Doktor. Neulich hat einer mit deiner Karte die Wirtsstube gesucht.'],
    ['selma', 'Er saß drin.'],
  ],
  pre5: [
    ['vera', 'Vera Blitz. Den Ärmel kannst du behalten, {n}. Wer zuerst an der Talstation ist, kriegt die Bergpost. Einverstanden?'],
    ['hedi', 'Ich krieg die Bahn wieder hin, Vera. Was hast du da oben zu schaffen gehabt?'],
  ],
  post5: [
    ['hedi', 'Da ist das erste Rad. Frisch gefettet, auf einem nagelneuen Holzbock.'],
    ['mila', 'Unterm Bock klebt noch der Lieferzettel. Gelber Blitz. Diesmal sogar scharf.'],
  ],

  // Sägewerk
  pre6: [
    ['vera', 'Du meinst, ich klau fünf Räder und kleb meinen Namen drunter? Fahr zum Sägewerk. Frag Rosa, was ich geladen hatte.'],
  ],
  post7: [
    ['rosa', 'Zeig mal den Zettel. Ja, meine fünf Böcke. Vera hat sie leer über den Wippensteg gefahren.'],
    ['hedi', 'Und das Rad passt auf den Millimeter. Wer die bestellt hat, kennt die Bahn.'],
  ],
  pre8: [
    ['bruno', 'Rosa will die Maße für den Festtisch. Nimm die Schnur zwischen den Fässern mit. Die mit den Knoten. Ein Knoten pro Gast.'],
    ['rosa', 'Bruno, das ist eine Wäscheleine.'],
    ['bruno', 'Und am Ende wird’s schon eng.'],
  ],
  pre9: [['rosa', 'Hinten bei den Bretterstapeln liegt mein Auftragsbuch. Bring’s mit. Da steht drin, wer die fünf Böcke bestellt hat.']],
  post10: [
    ['vera', 'Du hast das Buch trocken über den Flößerbach gekriegt. Und ich hab den Durchschlag. Schau mal, wer unterschrieben hat.'],
    ['rosa', 'Konrad Kauz. Der Stationswärter. Bezahlt hat er auch. Sogar die Schrauben.'],
  ],
  pre11: [['vera', 'Der Räderdieb ist an der Waldstation! Du nimmst den Weg über die Stämme. Ich fang ihn oben ab.']],
  post11: [
    ['hedi', 'Rad zwei. Am Bock steht in Konrads Schrift „Gesperrt“. Das hat er mir am Telefon auch gesagt.'],
    ['bruno', 'Und was hast du gesagt?'],
    ['hedi', 'Dass ich die Bahn schon wieder hinkrieg. Dann hab ich aufgelegt.'],
  ],

  // Kupfergrube
  pre12: [
    ['selma', 'Hol mir Konrads Wachbuch aus der Grube. Fahr zügig über die morschen Bretter. Die sacken kurz nach der ersten Berührung ab.'],
  ],
  post13: [['bruno', 'Zwischen den Pfannkuchen vom Bröckelsteg lag ein Zettel. Vera braucht mein Fernglas am Förderband.']],
  pre14: [
    ['vera', 'Gib mal her. Da hinten ist Konrad. Drei Schritte, Licht aufs Tragseil. Drei Schritte, wieder Licht.'],
    ['bruno', 'Am anderen Ende vom Förderband seid ihr näher dran. Halt da mal dein Telefon ans Fernglas.'],
  ],
  pre15: [
    ['vera', 'Kein Empfang. Nimm mein Telefon mit über den Schacht. Mila soll sich das Bild ansehen. Ich fahr die Hütten ab.'],
    ['hedi', 'Dein Telefon? Das gibst du sonst nicht mal zum Reparieren aus der Hand.'],
    ['vera', 'Bei dir auch weiterhin nicht.'],
  ],
  post16: [
    ['mila', 'Zeig mal, was du über die Halde gebracht hast. Ist das ein Vogel auf dem Seil? Ich hol ihn näher ran.'],
    ['selma', 'Das sind abstehende Drähte. Genau an der Stelle, die Konrad im Wachbuch markiert hat.'],
  ],
  pre17: [['vera', 'Die Hütten wissen Bescheid. Komm mit zur Grubenstation, {n}. Ich muss mich entschuldigen.']],
  post17: [
    ['kauz', 'Konrad Kauz. Ja, ich hab alle fünf rausgenommen. Nummer drei steht hinter dir.'],
    ['kauz', 'Das Tragseil ist angerissen. Dreimal hab ich gewarnt. Keiner hat mir geglaubt. Ohne Räder steigt mir keiner ein.'],
    ['vera', 'Ich hab „Räderdieb“ durchs ganze Tal gerufen. Das nehm ich zurück. Auch durchs ganze Tal.'],
    ['hedi', 'Konrad, ich hätte zuhören müssen. Du hast uns alle gerettet. Es tut mir leid.'],
    ['kauz', 'Hm. Ist das da mein Brief?'],
  ],

  // Eissee
  pre18: [
    ['kauz', 'Ein Platz am Festtisch. Für mich. Hm. Hol mir das Lagerbuch vom Eissee. Da steht drin, wo das Ersatzseil liegt.'],
    ['hedi', 'Auf dem Eis sachte ans Gas. Da dreht dir das Hinterrad leicht durch.'],
  ],
  post19: [
    ['vera', 'Hier, im Buch von der Schanze. „Ersatzseil, Trommel sechs.“ Unter Lagerort steht bloß „Musik“.'],
    ['kauz', 'Zwei Tonnen Stahl. Was spielt man denn darauf?'],
  ],
  pre20: [['pit', 'Bring das Buch über die Hängebrücke zur Probe. Wir suchen übrigens noch einen an der Tuba. Ich würd gern mal tanzen.']],
  pre21: [
    ['bruno', 'Im Wärterhaus an der Staumauer hängt ein Foto von der ersten Probe. Hinterm Käse.'],
    ['pit', 'Das Bild hängt da seit dreißig Jahren.'],
    ['bruno', 'Der Käse ist jünger.'],
  ],
  post22: [
    ['mila', 'Gut, dass du das Foto heil durch den Eisgang gekriegt hast. Hinten steht „Lager unter der Musikbühne“.'],
    ['pit', 'Den Pavillon haben sie zweimal gebaut. Hier am See und oben am Grat. Sogar die schiefe Dachrinne.'],
    ['selma', 'Diese schwarzen Streifen am Sockel … Mila, kannst du mir das vergrößern?'],
  ],
  pre23: [
    ['vera', 'Gib mir deine Briefe. Du hast schon die Rolle mit Selmas Karte. Wir treffen uns an der Seestation.'],
    ['vera', 'Und die Bergpost teilen wir uns. Die langen Wege nehm ich. Einverstanden, {n}?'],
  ],
  post23: [
    ['kauz', 'Viertes Rad im Bootshaus. Und, Frau Doktor? Wo graben wir?'],
    ['selma', 'Nirgends. Diese schwarzen Bänder im hellen Fels gibt’s nur am Gipfelgrat. Da steht die Bühne vom Foto.'],
    ['bruno', 'Deine Karte kriegt die ganze Wand. Die mit dem Hirsch drauf.'],
  ],

  // Gipfelgrat
  pre24: [['kauz', 'Nimm den Gratweg zum Pavillon. Ich schick die Bahnleute mit der Winde nach. Den Schlüssel fürs Lager hat Rosa.']],
  pre25: [
    ['rosa', 'Nimm den Schlüssel mit rüber. Die kleinen Lastgondeln laufen. Jede hat ihren eigenen Antrieb.'],
    ['pit', 'Rosa, wo geht’s denn da in den Keller? Ich kenn jede knarrende Diele da oben. Eine Tür gibt’s da nicht.'],
  ],
  post26: [
    ['rosa', 'Gib mal den Schlüssel, {n}. Pit, rück den Notenständer weg. Die Klappe ist genau drunter.'],
    ['pit', 'Trommel sechs! Wir sitzen seit zwanzig Jahren auf dem Ersatzseil. Und ich kleb Filz unter die Stühle, weil’s so dröhnt.'],
  ],
  pre27: [
    ['hedi', 'An der Sturmkante hab ich meinen Pokal geholt. Heute fahr ich da mit Werkzeug rauf. Kommst du mit?'],
    ['kauz', 'Hedi, den Schlüssel für den Antrieb …'],
    ['hedi', 'Hier. Du sagst, wann wir einschalten.'],
  ],
  post28: [
    ['bruno', 'Danke fürs Festessen, {n}. Rosa, bei dir auf der Bank wär noch Platz für einen Musikanten.'],
    ['rosa', 'Hab ich so zugeschnitten. Pit, den ersten Walzer tanzt du mit mir.'],
    ['bruno', 'Ich übernehm die Tuba. Für einen Walzer reicht meine Luft.'],
  ],
  pre29: [
    ['kauz', 'Neues Seil ist drauf. Vier Räder sind drin. Fahr mit Hedi zur Gipfelstation. Das fünfte setzen wir zusammen ein.'],
    ['vera', 'Unsere Post ist raus, {n}. Bis zur letzten Schanze fahr ich neben dir. Dann sehen wir mal.'],
  ],
  post29: [
    ['kauz', 'Fünftes Rad sitzt. Probefahrt und Prüfung sind durch. Hedi, du kannst.'],
    ['hedi', 'Sie fährt! Konrad, die erste Gondel zum Lichterfest gehört dir.'],
    ['bruno', 'Hierher, {n}! Neben Konrad. Rückt zusammen, die Fotografin sitzt mit am Tisch.'],
    ['mila', 'Selbstauslöser läuft. Konrad, den Brief kannst du jetzt wegstecken.'],
    ['kauz', 'Der kommt mit aufs Bild. Da steht mein Name drauf. Sonst steht da immer „An die Station“.'],
  ],

  // ---------- Zweiter Teil, 1 Talwärts ----------
  // 31 Das rote Licht
  pre30: [
    ['kauz', 'Nimm meine Grubenlampe mit. Den Weg runter kennst du ja.'],
    ['vera', 'Er hat den Weg hinter sich gesprengt. Wir sitzen hier oben fest. Nur du kommst da noch runter, {n}.'],
    ['hedi', 'Fahr ihm nach. Und fahr sauber.'],
  ],
  post30: [
    ['mila', 'Auf dem Film sind nur blaue Funken. Und einmal er, wie er auf dich wartet.'],
    ['vera', 'Wer haut denn ab und wartet dann?'],
    ['hedi', 'Einer, der nicht abhaut.'],
  ],
  // 32 Kantenlauf. Andeutung: Er hält an der Sturmkante, und Hedi weicht aus
  pre31: [
    ['vera', 'Ich hab dir mein Telefon in die Tasche gesteckt. Lass es an, wir hören hier oben alle mit.'],
    ['bruno', 'Frag ihn, was mit der Suppe war.'],
  ],
  post31: [
    ['mila', 'Ich hatte ihn im Teleobjektiv. An der Sturmkante ist er stehen geblieben. Einfach so. Hedi, was ist da?'],
    ['hedi', 'Aussicht. Wer will Kaffee?'],
    ['vera', 'Wir haben gar keinen Kaffee.'],
  ],
  // 33 Wolkenrutsche. Die letzte Schanze ist aus dem Festtisch gebaut
  pre32: [
    ['rosa', 'Ich wollt eben den Tisch abwischen. Da ist kein Tisch mehr.'],
    ['bruno', 'Der war doch gerade noch da. Ich hab mich dran festgehalten.'],
  ],
  post32: [
    ['rosa', 'Die Schanze, über die du gesprungen bist: Lärche, gehobelt, vorn eine Kerbe?'],
    ['bruno', 'Das ist mein Platz! Da sitz ich!'],
    ['rosa', 'Er hat unseren Festtisch zersägt. Und leider sehr sauber.'],
  ],
  // 34 Laternenweg. Jeder hat einen anderen Verdacht
  pre33: [
    ['selma', 'Er ist hinter meinen Bergkristallen her. Warum sonst mitten in der Nacht?'],
    ['vera', 'Ach was. Der will die Bergpost.'],
    ['pit', 'Es ist der Kesselgeist.'],
    ['mila', 'Pit, den hast du letzten Winter selbst erfunden.'],
    ['pit', 'Umso schlimmer.'],
  ],
  post33: [
    ['kauz', 'Er hätte dich längst abhängen können, {n}. Macht er aber nicht.'],
    ['vera', 'Das ist ja das Unheimliche.'],
  ],
  // 35 Gegenverkehr. Er spricht zum zweiten Mal, übers Telefon
  pre34: [
    ['kauz', 'Von mir habt ihr auch gedacht, ich wär’s.'],
    ['vera', 'Du warst es ja auch.'],
    ['kauz', 'Schon. Aber anders.'],
  ],
  post34: [
    ['gast', 'Guten Abend, Startnummer zwei. Sie fahren ordentlich. Es wird Ihnen nur nichts nützen.'],
    ['bruno', 'War er das? Woher hat der Veras Nummer?'],
    ['vera', 'Die steht auf jedem Paket.'],
  ],
  // 36 Gratbruch. Danach bekommt der Gipfelgrat auf der Karte seine Farbe zurück
  pre35: [
    ['kauz', 'Unten am Grat hängt die alte Stationslampe. Die hat einen Docht und keinen Stecker. Die geht auch ohne Strom.'],
    ['hedi', 'Dann mach sie an, {n}.'],
  ],
  post35: [
    ['mila', 'Sie brennt! Ich seh dich von hier! Und dahinter steht er und schaut sich das an.'],
    ['kauz', 'Er lässt sie brennen. So schlimm kann er nicht sein.'],
    ['pit', 'Seid mal still. Hört ihr das Gurgeln? So klingt kein See. So klingt ein Abfluss.'],
    ['mila', 'Und jetzt ist mein Film voll. Ausgerechnet! Ich leg einen neuen ein, dann geht’s weiter.'],
  ],
};

// Zwischen Strecke 30 und 31: erst das Foto, dann geht im Tal das Licht aus (umschwung.js), dann „Wieder?“
export const VORSPIEL = {
  foto: [
    ['mila', 'Der Selbstauslöser hat geklappt. Alle neun drauf. Und wer ist das da hinten bei deinem Motorrad?'],
    ['bruno', 'Der? Der sitzt doch hier am Tisch. Suppe hat er auch schon.'],
    ['vera', 'Ich dachte, der gehört zu dir.'],
    ['rosa', 'Die Bank knarzt bei jedem. Bei ihm nicht.'],
    ['gast', 'Schönes Tal. Das hätte ich gern wieder. Packen Sie schon mal.'],
  ],
  // hier der Umschwung: Lichter aus, Station für Station
  wieder: [
    ['bruno', 'Packen? Es gibt noch Nachtisch.'],
    ['pit', 'Das Licht war ich nicht.'],
    ['vera', '„Wieder“? Was heißt hier „wieder“?'],
    ['kauz', 'Vielleicht meint er bloß die Aussicht.'],
    ['hedi', '{n}, an deinem Motorrad hängt eine Nummer. Die Zwei. Von mir ist die nicht.'],
  ],
};

const q = (id, who, after, title, text, goal, reward, done) => ({ id, who, after, title, text, goal, reward, done });
// after: Strecke, die geschafft sein muss (-1 = von Anfang an)
export const QUESTS = [
  q('h1', 'hedi', -1, 'Die erste Runde', 'Bring die Einladungen über die Talwiesen. Schaff „Erste Post“.', { t: 'finish', track: 0 }, { coins: 120 }, 'Sogar der Umschlag mit dem losen Klebstreifen ist noch zu. Du bist eingestellt.'),
  q('b1', 'bruno', 0, 'Milch, keine Butter', 'Hol die Milch von der „Kuhweide“ mit höchstens 3 Stürzen. Butter hab ich genug.', { t: 'faults', track: 1, n: 3 }, { coins: 150, part: 'gams' }, 'Die Milch kommt in den Teig. Das Kettenrad aus dem Keller kriegst du.'),
  q('m1', 'mila', 1, 'Auf einem Rad', 'Fahr 8 Meter am Stück auf dem Hinterrad. Ich leg mich fürs Foto ins Gras.', { t: 'wheelie', n: 8 }, { coins: 150 }, 'Man sieht dich, die Berge und ganz vorn eine sehr große Ameise.'),
  q('m7', 'mila', 1, 'Über Wasser', 'Schaff beim „Bachsprung“ 0,9 Sekunden Flugzeit am Stück mit höchstens 2 Stürzen in der Fahrt.', { t: 'trick', track: 2, air: 0.9, faults: 2 }, { coins: 130 }, 'Die Forelle unterm Motorrad hab ich erst zu Hause entdeckt.'),
  q('h2', 'hedi', 2, 'Drei freie Haken', 'Hol auf 3 Strecken Silber oder Gold. Ich hab noch drei Haken über der Werkbank.', { t: 'medals', lvl: 2, n: 3 }, { coins: 250, part: 'gams' }, 'Passt. Den Zehnerschlüssel häng ich an die Tür.'),
  q('h7', 'hedi', 2, 'Der Leihmotor', 'Fahr „Heuwagen“ in Silberzeit oder schneller. Ich will wissen, ob sich die Reparatur gelohnt hat.', { t: 'time', track: 3, lvl: 2 }, { coins: 140 }, 'Hat sich gelohnt. Die übrige Schraube gehört wohl doch zur Sitzbank.'),
  q('s1', 'selma', 3, 'Die ersten Fundorte', 'Sammle insgesamt 9 Bergkristalle für meine Karte.', { t: 'crystals', n: 9 }, { coins: 200, part: 'gams' }, 'Neun Punkte sind eingetragen. Mit deinem Vergaser hab ich das Papier beschwert.'),
  q('v1', 'vera', 5, 'Gegenwind', 'Schlag meine Zeit auf „Mühlenhang“. Bergauf zählt der Motor. Bergab zähl ich.', { t: 'ghost', track: 4 }, { coins: 300, part: 'gams' }, 'Gegenwind. Auch bergab.'),
  q('b2', 'bruno', 5, 'Die Suppe!', 'Bring den Suppentopf über die „Talstation“. Höchstens 2 Stürze, ich hab nur die kleinen Schüsseln mitgegeben.', { t: 'faults', track: 5, n: 2 }, { coins: 200, paint: 'orange' }, 'Für alle hat’s gereicht. Hier, der orange Lack war eigentlich für den Zaun.'),
  q('m2', 'mila', 6, 'Kopfüber', 'Lande einen Salto. Die Strecke suchst du aus. Ich stell das Mikro ab.', { t: 'flips', n: 1 }, { coins: 250 }, 'Schade um den Ton. Hedi hat gepfiffen.'),
  q('r1', 'rosa', 6, 'Das Musterbrett', 'Bring mein Muster über den „Wippensteg“. Einmal ins Ziel reicht. Bruno soll sich endlich ein Holz aussuchen.', { t: 'finish', track: 7 }, { coins: 120 }, 'Er nimmt Fichte. Weil die zum Braten passt.'),
  q('h3', 'hedi', 7, 'Wasserwaage', 'Fahr den „Wippensteg“ mit höchstens 2 Stürzen. Rosa will ihre Wasserwaage wiederhaben.', { t: 'faults', track: 7, n: 2 }, { coins: 220, part: 'gams' }, 'Die Blase sitzt mittig. Bei Rosa hängt das Regal schief.'),
  q('b3', 'bruno', 8, 'Volle Fässer', 'Fahr die „Fassparade“ mit höchstens 2 Stürzen. Ich möchte Most ausschenken und keinen Schaum.', { t: 'faults', track: 8, n: 2 }, { coins: 240, part: 'wuehler' }, 'Ein Krug für Rosa, einer für mich. Für dich liegt ein Kolben auf dem Tresen.'),
  q('r2', 'rosa', 8, 'Ohne Schramme', 'Fahr „Bretterstapel“ ohne Sturz. Die Tischplatte ist frisch gehobelt.', { t: 'faults', track: 9, n: 0 }, { coins: 250 }, 'Kein Kratzer. Und jetzt kommt Bruno mit dem Brotmesser.'),
  q('s2', 'selma', 9, 'Die Probenkiste', 'Sammle insgesamt 24 Bergkristalle. Ich sortiere sie nach Fundort.', { t: 'crystals', n: 24 }, { coins: 300, part: 'wuehler' }, 'Bruno hat sie der Größe nach sortiert. Ich fang noch mal an.'),
  q('m8', 'mila', 9, 'Die Spiegelung', 'Fahr am „Flößerbach“ in derselben Fahrt 6 m am Stück auf dem Hinterrad und bleib einmal 0,9 Sekunden in der Luft.', { t: 'trick', track: 10, wheelie: 6, air: 0.9 }, { coins: 240 }, 'Auf dem Foto fährt dein Spiegelbild unter der Brücke durch. Das häng ich verkehrt rum auf.'),
  q('m3', 'mila', 10, 'Luftpost', 'Bleib 1,5 Sekunden am Stück in der Luft. Ich brauch einen Sprung für den Vorspann.', { t: 'air', n: 1.5 }, { coins: 250, paint: 'tuerkis' }, 'Ich hab den Himmel mit deinem neuen Lack verglichen. Türkis kommt hin.'),
  q('v6', 'vera', 10, 'Zweiter Durchschlag', 'Bring Rosas Beleg zur „Waldstation“. Silberzeit oder schneller. Ich fahr das Original.', { t: 'time', track: 11, lvl: 2 }, { coins: 200 }, 'Deine Kopie ist lesbarer. Ich hatte die Quittung im Handschuh.'),
  q('v2', 'vera', 11, 'Zweite Runde', 'Schlag meine Zeit auf „Holzweg“. Die Linie zwischen den Stämmen hab ich für mich behalten.', { t: 'ghost', track: 6 }, { coins: 350, part: 'wuehler' }, 'Ach. Da geht’s auch lang.'),
  q('h4', 'hedi', 11, 'Fünf auf einen Streich', 'Hol auf 5 Strecken Gold. Mal sehen, ob mein alter Medaillenständer noch trägt.', { t: 'medals', lvl: 3, n: 5 }, { coins: 400 }, 'Hält. Die Werkbank drunter biegt sich ein bisschen.'),
  q('s6', 'selma', 12, 'Dünnschliffe', 'Bring meine Glasplättchen über den „Bröckelsteg“. Höchstens 1 Sturz.', { t: 'faults', track: 13, n: 1 }, { coins: 230 }, 'Nur ein Riss. Der gehört ins Gestein.'),
  q('b4', 'bruno', 13, 'Pfannkuchenstapel', 'Noch eine Ladung Pfannkuchen über den „Bröckelsteg“, bitte. Höchstens 2 Stürze.', { t: 'faults', track: 13, n: 2 }, { coins: 280, part: 'wuehler' }, 'Wenn man den obersten umdreht, sieht keiner was.'),
  q('m4', 'mila', 14, 'Zwei im Kasten', 'Lande 2 Saltos in einer Fahrt. Ich will einen von links und einen von rechts filmen.', { t: 'flipsRun', n: 2 }, { coins: 350 }, 'Für den zweiten musste ich durch einen Bach. Die Kamera war höher als der Bach.'),
  q('m9', 'mila', 14, 'Die Totale', 'Beim „Schachtsprung“ in einer Fahrt 1 Sekunde am Stück fliegen und 5 m am Stück auf dem Hinterrad fahren.', { t: 'trick', track: 15, air: 1, wheelie: 5 }, { coins: 290 }, 'Oben am Bildrand deine Stiefel, unten dein Schatten. Dazwischen passt das ganze Tal.'),
  q('h8', 'hedi', 15, 'Die lose Mutter', 'Schaff „Geröllhalde“ in Silberzeit oder schneller. Ich hör mir an, ob da noch was klappert.', { t: 'time', track: 16, lvl: 2 }, { coins: 240 }, 'Es war die Mutter in meiner Jackentasche. Ich sag’s ja ungern.'),
  q('s3', 'selma', 16, 'Kupferader', 'Sammle insgesamt 42 Bergkristalle. Achte mal auf die feinen grünen Einschlüsse.', { t: 'crystals', n: 42 }, { coins: 400, part: 'wuehler' }, 'In der Probe aus der Grube steckt Kupfer. In der Kiste darunter ein Teil für den Wühler.'),
  q('v3', 'vera', 17, 'Unter Tage', 'Schlag meine Zeit auf „Lorenweg“. Die Stoppuhr leihe ich dir. Die Ausreden behalt ich.', { t: 'ghost', track: 12 }, { coins: 400, part: 'falke' }, 'Einmal hab ich kurz überlegt, ob die Uhr vorgeht. War ja meine.'),
  q('k1', 'kauz', 18, 'Ruhige Hand', 'Bring die Prüflehre über „Glatteis“. Höchstens 2 Stürze. Die ist noch vom Bahnbau.', { t: 'faults', track: 18, n: 2 }, { coins: 300, part: 'falke' }, 'Schließt sauber. Kann ich noch mal vierzig Jahre nehmen.'),
  q('k3', 'kauz', 18, 'Über die Kuppe', '„Schneeschanze“. Bleib 1 Sekunde am Stück in der Luft, höchstens 1 Sturz in der Fahrt. Mila meint, ich zähle falsch.', { t: 'trick', track: 19, air: 1, faults: 1 }, { coins: 260 }, 'Stimmt auf den Pendelschlag. Die Uhr im Wärterhaus geht noch richtig.'),
  q('m5', 'mila', 20, 'Das lange Bild', 'Fahr 20 Meter am Stück auf dem Hinterrad. Das wird ein Bild über zwei Seiten.', { t: 'wheelie', n: 20 }, { coins: 350 }, 'Genau in der Buchfalte ist dein Vorderrad. Gut, dass du es nicht brauchst.'),
  q('p1', 'pit', 20, 'Der Auftakt', 'Fahr „Staumauer“ in Silberzeit oder schneller. Ich probier dazu einen flotten Marsch.', { t: 'time', track: 21, lvl: 2 }, { coins: 250 }, 'Der erste Teil ging gut. Beim zweiten musste ich Luft holen.'),
  q('b5', 'bruno', 21, 'Der gute Käse', 'Hol meinen Käse von der „Staumauer“. Höchstens 3 Stürze. Der Laib hat schon einen Sprung.', { t: 'faults', track: 21, n: 3 }, { coins: 320, paint: 'violett' }, 'Er riecht, wie er riechen soll. Du jetzt leider auch.'),
  q('p2', 'pit', 21, 'Zwei Notenständer', 'Schaff „Eisgang“ mit höchstens 2 Stürzen. An den Ständern hängt noch das Notenblatt für den Walzer.', { t: 'faults', track: 22, n: 2 }, { coins: 290 }, 'Zum ersten Mal seh ich auch die zweite Seite. Wir hätten wiederholen sollen.'),
  q('s4', 'selma', 22, 'Die Karte vom See', 'Sammle insgesamt 60 Bergkristalle. Dann kann ich die Fundorte am See einzeichnen.', { t: 'crystals', n: 60 }, { coins: 450, part: 'falke' }, 'Blau für den See, Rot für die Fundorte. Der Kaffeering bleibt. Da steht sogar die Hütte.'),
  q('v4', 'vera', 23, 'Auf Augenhöhe', 'Schlag meine Zeit auf „Schneeschanze“. Meine Spur kennst du. Jetzt will ich deine sehen.', { t: 'ghost', track: 19 }, { coins: 450, part: 'falke' }, 'Verdient. Ganz ohne Gegenwind.'),
  q('h5', 'hedi', 23, 'Meisterklasse', 'Hol auf 12 Strecken Gold. Zwölf waren’s bei meiner ersten Meisterschaft.', { t: 'medals', lvl: 3, n: 12 }, { coins: 600 }, 'Meinen Pokal hab ich schon mal entstaubt.'),
  q('s7', 'selma', 23, 'Der schwarze Streifen', 'Fahr auf „Gratweg“ 4 m am Stück auf dem Hinterrad. In der Fahrt höchstens 2 Stürze. Ich prüfe die Reifenspur.', { t: 'trick', track: 24, wheelie: 4, faults: 2 }, { coins: 300 }, 'Unter der Lupe ganz eindeutig Gummi. Das streiche ich aus der Karte.'),
  q('k2', 'kauz', 25, 'Letzte Kontrolle', 'Schau bei der „Gondelfahrt“ nach dem Seil der Lastbahn. Höchstens 3 Stürze.', { t: 'faults', track: 25, n: 3 }, { coins: 400, part: 'falke' }, 'Läuft mittig. Das Ersatzteil aus der alten Winde passt an deinen Falken.'),
  q('r3', 'rosa', 25, 'Die breite Bank', 'Fahr „Wolkenleiter“ in Silberzeit oder schneller. Bring mir Brunos neue Sitzordnung.', { t: 'time', track: 26, lvl: 2 }, { coins: 310 }, 'Für die Ziehharmonika rechne ich zwei Plätze. Im Sitzen geht die in die Breite.'),
  q('m6', 'mila', 26, 'Der große Film', 'Lande insgesamt 15 Saltos. Für den Abspann nehm ich die Landungen.', { t: 'flips', n: 15 }, { coins: 500 }, 'Der Abspann ist länger als der Film. Ich lass das so.'),
  q('h9', 'hedi', 26, 'Hedis Pokalstrecke', 'Schaff „Sturmkante“ mit 1,2 Sekunden Flugzeit am Stück und höchstens 1 Sturz in derselben Fahrt.', { t: 'trick', track: 27, air: 1.2, faults: 1 }, { coins: 400 }, 'Von da oben sieht man bis in meine Werkstatt. Hatte ich ganz vergessen.'),
  q('b6', 'bruno', 28, 'Festessen', 'Bring das Festessen über „Polarlicht“. Höchstens 3 Stürze. Oben gibt’s nur eine einzige Tischdecke.', { t: 'faults', track: 28, n: 3 }, { coins: 450 }, 'Die Decke ist sauber geblieben. Bis ich die Soße aufgetragen hab.'),
  q('v5', 'vera', 29, 'Das letzte Rennen', 'Schlag meine Zeit auf „Gipfelstation“. Um den Kaffee fahren wir. Wer verliert, kocht.', { t: 'ghost', track: 29 }, { coins: 800 }, 'Du bist schneller als ich. Jetzt ist es raus. Milch?'),
  q('s5', 'selma', 29, 'Alle neunzig', 'Finde alle 90 Bergkristalle im Tal. Einen Platz in der Vitrine halte ich frei.', { t: 'crystals', n: 90 }, { coins: 1000 }, 'Der schönste heißt jetzt „{n}“. Das Schild hab ich von Hand geschrieben.'),
  q('h6', 'hedi', 29, 'Der Pokal', 'Hol auf den ersten 30 Strecken Gold. Diesmal geht’s um meinen Pokal.', { t: 'medals', lvl: 3, n: 30 }, { coins: 2000 }, 'Nimm ihn, {n}. Die Delle unterm Henkel ist von der Sturmkante. Lass die bitte drin.'),
  q('b7', 'bruno', 29, 'Frühstück im Freien', 'Fahr die „Kuhweide“ ohne Sturz. Ich hab die guten Tassen eingepackt. Für die ganze Tischgesellschaft.', { t: 'faults', track: 1, n: 0 }, { coins: 280 }, 'Alle Henkel noch dran. Stell die Kanne auf den flachen Stein.'),
  q('v7', 'vera', 29, 'Sonntagspost', 'Schaff „Holzweg“ in Silberzeit oder schneller. Ein Brief, zwei Motorräder. Du fährst hin, ich fahr die Antwort zurück.', { t: 'time', track: 6, lvl: 2 }, { coins: 320 }, 'Schon die Antwort von Hedi. Mach du auf.'),
  q('b8', 'bruno', 30, 'Einmal Suppe, kalt', 'Bring ihm die Suppe über den „Kantenlauf“ hinterher. Höchstens 3 Stürze. Er soll sehen, was er verpasst.', { t: 'faults', track: 31, n: 3 }, { coins: 380 }, 'Er hat sie wieder stehen lassen? Dann ist er wirklich ein schlechter Mensch.'),
  q('r4', 'rosa', 32, 'Ein Stück vom Tisch', 'Hol mir von der „Wolkenrutsche“ einen Span mit höchstens 2 Stürzen. Ich will wissen, womit er gesägt hat.', { t: 'faults', track: 32, n: 2 }, { coins: 400 }, 'Feines Blatt, ruhige Hand. Das ärgert mich am meisten.'),
  q('m10', 'mila', 33, 'Blaue Funken', 'Fahr auf dem „Laternenweg“ 5 m am Stück auf dem Hinterrad, dann hab ich dich und seine Funken in einem Bild.', { t: 'trick', track: 33, wheelie: 5 }, { coins: 400 }, 'Du bist scharf. Er ist ein blauer Strich. Immerhin ein schöner.'),
  q('v8', 'vera', 35, 'Näher ran', 'Schaff „Das rote Licht“ in Silberzeit oder schneller. Ich will wissen, was auf seinem Rücklicht steht.', { t: 'time', track: 30, lvl: 2 }, { coins: 420 }, 'Nichts steht drauf. Frisch geputzt ist es. Das macht mich ganz nervös.'),
  q('k4', 'kauz', 35, 'Öl für die Lampe', 'Bring Öl über den „Gratbruch“. Höchstens 1 Sturz. Es ist die gute Kanne.', { t: 'faults', track: 35, n: 1 }, { coins: 420 }, 'Kein Tropfen daneben. Jetzt brennt sie, bis einer sie ausmacht.'),
  q('p3', 'pit', 29, 'Der Brückenwalzer', 'Auf der „Hängebrücke“ in einer Fahrt 7 m am Stück auf dem Hinterrad und höchstens 1 Sturz. Ich spiel dir den Takt.', { t: 'trick', track: 20, wheelie: 7, faults: 1 }, { coins: 360 }, 'So leicht möcht ich auch mal übers Parkett kommen.'),
];
export const PARTS_NEEDED = { murmel: 0, gams: 4, wuehler: 4, falke: 4 };
export const BIKE_TEXT = {
  murmel: 'Hedis alte Werkstattmaschine. Gutmütig und unkaputtbar.',
  gams: 'Leicht und wendig. Dreht in der Luft besonders willig.',
  wuehler: 'Beißt sich fest, wo andere durchdrehen. Stark am Hang.',
  falke: 'Schnell und direkt. Für alle, die Vera ärgern wollen.',
};
