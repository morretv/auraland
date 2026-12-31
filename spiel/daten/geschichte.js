// geschichte.js – Personen und Dialogskripte für Auraland
// Reine Daten: keine Funktionen, kein eval. Aufbau laut spiel/VERTRAG.md, Abschnitt 5.
window.AL = window.AL || {};

// Namen und Farben der Sprecher (Schlüssel wie im Vertrag, dazu die Nebenfiguren)
AL.PERSONEN = {
  oda:      { name: 'Tante Oda',        farbe: '#e8b06a' },
  mika:     { name: 'Mika',             farbe: '#ff6f7d' },
  veyr:     { name: 'Veyr',             farbe: '#9aa7c7' },
  jule:     { name: 'Kapitänin Jule',   farbe: '#7fb7d9' },
  quirin:   { name: 'Professor Quirin', farbe: '#b8e08a' },
  pim:      { name: 'Pim',              farbe: '#ffd35c' },
  flora:    { name: 'Flora',            farbe: '#7ed26b' },
  tobias:   { name: 'Tobias',           farbe: '#a8e6cf' },
  maris:    { name: 'Maris',            farbe: '#5db7ff' },
  jorin:    { name: 'Jorin',            farbe: '#a9dcff' },
  bri:      { name: 'Bri',              farbe: '#ff9b54' },
  gneis:    { name: 'Gneis',            farbe: '#c9b28a' },
  nyx:      { name: 'Nyx',              farbe: '#b58cff' },
  aurel:    { name: 'Aurel',            farbe: '#ffe066' },
  ordnung:  { name: 'Ordenskämpfer',    farbe: '#b0b4c0' },
  dorf:     { name: 'Dorfbewohner',     farbe: '#e6d7b8' },
  haendler: { name: 'Händler',          farbe: '#f0c674' },
  // Nebenfiguren
  leuchtturm: { name: 'Alte Leuchtturmwärterin', farbe: '#d9c7a8' },
  chronist:   { name: 'Reisender Chronist',      farbe: '#d8c2e8' },
  witwe:      { name: 'Steinmetzwitwe',          farbe: '#cfc5b4' },
  lene: { name: 'Wanderin Lene',   farbe: '#b6e388' },
  bo:   { name: 'Pfadfinder Bo',   farbe: '#9fd3a8' },
  tim:  { name: 'Segler Tim',      farbe: '#9cc9e8' },
  ria:  { name: 'Wetterkundige Ria', farbe: '#a8d8e8' },
  sanna: { name: 'Netzflickerin Sanna', farbe: '#9ec7d8' },
  ole:   { name: 'Fischer Ole',    farbe: '#8fb8cf' },
  nils:  { name: 'Schneeläufer Nils', farbe: '#bfe0f2' },
  ina:   { name: 'Frostwächterin Ina', farbe: '#c8e6f5' },
  herta: { name: 'Schmiedin Herta', farbe: '#f0a878' },
  kuno:  { name: 'Bergführer Kuno', farbe: '#e0a070' },
  bert:  { name: 'Steinmetz Bert', farbe: '#c9b89c' },
  mira:  { name: 'Geologin Mira',  farbe: '#c0b090' },
  rolf:  { name: 'Nachtwächter Rolf', farbe: '#a89cc0' },
  ela:   { name: 'Schattenläuferin Ela', farbe: '#b0a0d0' },
  yara:   { name: 'Lichtträgerin Yara', farbe: '#f2e2a0' },
  janos: { name: 'Wolkenreiter Janos', farbe: '#e8d8a8' },
  // Neue Stimmen für Story und Geheimnisse
  lieke: { name: 'Kräuterfrau Lieke', farbe: '#9fd88a' },
  finn:  { name: 'Junge Finn', farbe: '#8fc8ff' },
  bruno: { name: 'Fischer Bruno', farbe: '#8fb8d8' },
  torben: { name: 'Wächter Torben', farbe: '#b8c8d8' },
  oskar: { name: 'Schmied Oskar', farbe: '#f0a070' },
  alva:  { name: 'Chronistin Alva', farbe: '#d8c2e8' },
  lyra:  { name: 'Sängerin Lyra', farbe: '#f0c8e8' },
  timo:  { name: 'Glockenwächter Timo', farbe: '#b8d0e8' },
  mare:  { name: 'Netzflechterin Mare', farbe: '#9fe0d0' },
  frida: { name: 'Bergsteigerin Frida', farbe: '#f0d0a0' }
};

AL.SKRIPTE = {

// =====================================================================
// PROLOG – Lindenfurt
// =====================================================================
'prolog_ankunft': [
  {effekt: 'blitz'},
  {text: 'Die Nacht vor dem Aurafest. Über Lindenfurt flackert der große Dorfkristall wie eine Kerze im Wind.'},
  {denken: 'Er war doch eben noch so hell... Riolu schmiegt sich ängstlich an mein Bein.'},
  {sprich: 'dorf', text: 'Der Kristall! Morgen ist das Aurafest, und er spielt verrückt!'},
  {sprich: 'dorf', text: 'Bei meiner Nachbarin ist die Milch sauer geworden. Und die Kinder streiten sich um jeden Stock!'},
  {text: 'Am nächsten Morgen liegt auf dem Dorfplatz eine graue Feder. Sie ist weich und seltsam kalt.'},
  {denken: 'Wo kommt die bloß her? Und warum sind heute alle so gereizt?'},
  {held: 'frage'},
  {text: 'Tante Oda steht vor ihrer Werkstatt und betrachtet den trüben Kristall. Sie wirkt keinen Tag überrascht.'},
  {denken: 'Ich sollte mit Oda sprechen.'},
  {flagge: 'prolog_gelesen'}
],

'prolog_oda': [
  {wenn: {flagge: 'oda_erklaert', dann: [
    {sprich: 'oda', text: 'Quirin wartet schon. Und vergiss nicht: Auch ein kleiner Funke kann einen ganzen Turm erhellen.'}
  ], sonst: [
    {sprich: 'oda', text: 'Morgen, Kleines. Oder Abend. Bei dem Licht da oben verliere ich jedes Zeitgefühl.'},
    {denken: 'Tante Oda nimmt es mal wieder mit Humor.'},
    {sprich: 'oda', text: 'Der Dorfkristall hat sein Leuchten verloren. Nicht nur unserer. Quirin sagt, in anderen Orten ist es genauso.'},
    {sprich: 'oda', text: 'Einen Kristall allein kann man wieder entzünden. Aber alle auf einmal? Das schafft nur der Himmelsturm.'},
    {sprich: 'oda', text: 'Sein Tor öffnet sich für jemanden, der die acht Orden der Arenen trägt. Jeder Orden enthält einen Splitter des ersten Kristalls.'},
    {denken: 'Acht Arenen. Acht Orden. Das ist eine ziemliche Reise.'},
    {sprich: 'oda', text: 'Quirin hat drei junge Auramon in Pflege. Such dir eines aus. Dein Riolu bleibt natürlich an deiner Seite – ihr seid doch schon immer ein Team, seit du ihn als winziges Baby bekommen hast.'},
    {sprich: 'oda', text: 'Ach, und die graue Feder? Die gehört zu keiner Kreatur, die ich kenne. Das gefällt mir nicht.'},
    {held: 'ruhe'},
    {flagge: 'oda_erklaert'}
  ]}}
],

'prolog_quirin': [
  {wenn: {flagge: 'starter_gewaehlt', dann: [
    {sprich: 'quirin', text: 'Ah, du bist es! Denk an meinen Auradex: Jedes Auramon, das du siehst oder fängst, wird eingetragen. Für die Wissenschaft!'}
  ], sonst: [
    {sprich: 'quirin', text: 'Ah! Morgen! Äh... Moment. Wo ist mein Stift? Egal. Du bist wegen eines Startpartners hier, richtig?'},
    {sprich: 'quirin', text: 'Dein Riolu ist ja schon an deiner Seite. Du hast ihn als winziges Baby bekommen, und jetzt ist er ein mutiger kleiner Partner.'},
    {sprich: 'quirin', text: 'Ich habe drei junge Auramon großgezogen. Such dir eines davon aus – dann reist du mit Riolu und einem neuen Freund.'},
    {sprich: 'quirin', text: 'Glumanda ist ein kleines Feuermolch-Auramon mit Flammenschweif. Froxy ein Wasserfrosch mit großen gelben Augen. Bauz ein rundes Pflanzenküken mit grüner Blattschleife.'},
    {sprich: 'quirin', text: 'Wähle weise. Dein neuer Partner bleibt an deiner Seite, solange du es willst.'},
    {starterWahl: true},
    {denken: 'Riolu und mein neuer Partner! Zusammen sind wir stark.'},
    {held: 'freude'},
    {sprich: 'quirin', text: 'Hervorragend! Hier sind zehn Fangkristalle und drei Heiltränke. Schwache wilde Auramon lassen sich leichter fangen.'},
    {geben: {gegenstand: 'Fangkristall', anzahl: 10}},
    {geben: {gegenstand: 'Heiltrank', anzahl: 3}},
    {sprich: 'quirin', text: 'Mika war eben hier. Sie hat sich den Partner genommen, der deinem gegenüber im Vorteil ist. So ist sie.'},
    {gibMikaStarter: true},
    {flagge: 'starter_gewaehlt'},
    {sprich: 'quirin', text: 'Mein Auradex speichert alles, was du siehst und fängst. Ich bin gespannt auf deine Daten!'},
    {denken: 'Mika hat sich also schon bedient.'}
  ]}}
],

'prolog_pim': [
  {sprich: 'pim', text: 'Hallo! Hast du die graue Feder gesehen? Sie ist so kalt wie ein Kiesel im Schatten.'},
  {sprich: 'pim', text: 'Die Großen sagen, der Kristall ist nur müde. Aber ich glaube, er hat Angst.'},
  {sprich: 'pim', text: 'Mika ist schon losgelaufen! Die wollte unbedingt als Erste beim Aurafest sein. Dabei ist das Fest doch erst übermorgen!'},
  {denken: 'Pim sieht mehr als die meisten Erwachsenen.'},
  {sprich: 'pim', text: 'Wenn du gehst, bring mir ein Auramon aus dem Blütenhain mit, ja?'}
],

'prolog_mika': [
  {wenn: {flagge: 'mika1_besiegt', dann: [
    {sprich: 'mika', text: 'Ich gehe in den Blütenhain! Hol dir deinen Orden, wenn du kannst – ich war schneller!'}
  ], sonst: [
    {sprich: 'mika', text: 'Ha! Da bist du ja! Quirin hat mir schon erzählt, dass du auch losziehst.'},
    {sprich: 'mika', text: 'Mein Partner ist stärker als deiner. Wetten? Los, ein kurzer Kampf! Wer gewinnt, wird zuerst Champion!'},
    {denken: 'Sie heißt Mika. Wir kennen uns aus der Schule. Sie ist immer schneller als alle anderen.'},
    {waehle: [
      {text: 'Klar, lass uns kämpfen!', dann: [
        {kampf: {art: 'trainer', name: 'Mika', team: [{wesen: 'mikaStarter', lv: 5}, {wesen: 17, lv: 4}], belohnung: 150, hintergrund: 'wiese', musik: 'kampf'}},
        {sprich: 'mika', text: 'Autsch! ... Okay, okay, du hast gewonnen. Aber das war nur der Anfang!'},
        {sprich: 'mika', text: 'Ich gehe jetzt in den Blütenhain. Ich hole als Erste einen Orden! Beeil dich, sonst siehst du nur meinen Staub!'},
        {held: 'freude'},
        {flagge: 'mika1_besiegt'},
        {denken: 'Das war knapp. Aber mein Partner hat toll gekämpft.'}
      ]},
      {text: 'Später. Ich muss mich erst vorbereiten.', dann: [
        {sprich: 'mika', text: 'Pah! Feigling! Dann warte ich eben hier, bis du dir einen Mut zusammengesucht hast.'}
      ]}
    ]}
  ]}}
],

// =====================================================================
// KAPITEL 1 – Blütenhain und Sonnenwacht (Pflanze, Schalter)
// =====================================================================
'k1_start': [
  {titel: 'Kapitel 1', unter: 'Der erste Orden', kapitel: 1},
  {text: 'Der Blütenhain dehnt sich vor dir aus. Hohes Gras raschelt im Wind, irgendwo summt eine Glutbiene.'},
  {denken: 'Zwischen den Blumen glitzern Aurakristalle. Hier muss es wilde Auramon geben.'},
  {text: 'Ein Schild am Weg: „Sonnenwacht – noch ein Stück nach Osten.“ Der Weg dorthin ist von einem Kristalltor versperrt.'},
  {denken: 'Irgendwo muss ein Kristallschalter sein. Dann öffnet sich das Tor.'},
  {flagge: 'k1_gestartet'}
],

'k1_trainer1': [
  {wenn: {flagge: 'k1_t1_besiegt', dann: [
    {sprich: 'lene', text: 'Tipp: Der Kristallschalter liegt ein Stück nördlich im hohen Gras. Trau dich!'}
  ], sonst: [
    {sprich: 'lene', text: 'Hallo! Ich wandere durch den Blütenhain, solange die Blumen noch so kräftig blühen.'},
    {sprich: 'lene', text: 'Ein Kampf bringt uns beide weiter. Einverstanden?'},
    {waehle: [
      {text: 'Einverstanden!', dann: [
        {kampf: {art: 'trainer', name: 'Wanderin Lene', team: [{wesen: 12, lv: 6}, {wesen: 17, lv: 7}], belohnung: 80, hintergrund: 'wiese', musik: 'kampf'}},
        {sprich: 'lene', text: 'Schön gekämpft! Dein Partner vertraut dir schon. Das sieht man.'},
        {flagge: 'k1_t1_besiegt'}
      ]},
      {text: 'Lieber nicht.', dann: [
        {sprich: 'lene', text: 'Kein Problem. Das Gras läuft dir nicht weg.'}
      ]}
    ]}
  ]}}
],

'k1_trainer2': [
  {wenn: {flagge: 'k1_t2_besiegt', dann: [
    {sprich: 'bo', text: 'Das Kristalltor ist offen! Sonnenwacht liegt direkt hinter dem Hügel.'}
  ], sonst: [
    {sprich: 'bo', text: 'Psst! Ich bin Pfadfinder Bo. Ich beobachte hier eine Familie Knospchen.'},
    {sprich: 'bo', text: 'Aber ein Pfadfinder muss auch kämpfen können. Zeig mir dein Team!'},
    {kampf: {art: 'trainer', name: 'Pfadfinder Bo', team: [{wesen: 28, lv: 7}, {wesen: 14, lv: 8}], belohnung: 100, hintergrund: 'wiese', musik: 'kampf'}},
    {sprich: 'bo', text: 'Stark! Nimm den Weg nach Osten. Und schau dich um – hier liegen überall nützliche Dinge im Gras.'},
    {flagge: 'k1_t2_besiegt'}
  ]}}
],

'k1_ankunft': [
  {wenn: {flagge: 'k1_angekommen', dann: [], sonst: [
    {text: 'Sonnenwacht ist ein Städtchen aus hellem Holz und warmem Stein. Überall blühen Blumenkästen.'},
    {sprich: 'pim', text: 'Du bist da! Schau, die Arena hat ein Dach wie eine große Blüte!'},
    {sprich: 'pim', text: 'Mama sagt, die Kristalle hier leuchten schwächer als früher. Aber die Blumen wachsen trotzdem.'},
    {denken: 'Die Arena ist das große Haus mit dem Blätterdach. Flora soll dort auf Herausforderer warten.'},
    {flagge: 'k1_angekommen'}
  ]}}
],

'arena1_flora': [
  {wenn: {flagge: 'orden1', dann: [
    {sprich: 'flora', text: 'Der Blütenorden steht dir gut. Und der Stadtkristall leuchtet wieder ein wenig heller, seit du da warst.'}
  ], sonst: [
    {sprich: 'flora', text: 'Willkommen in meiner Arena! Ich bin Flora. Ich ziehe die Pflanzen groß, die du auf dem Weg gesehen hast.'},
    {sprich: 'flora', text: 'Ein Orden ist kein Spielzeug. Er ist ein Stück Verantwortung. Zeig mir, dass du bereit bist!'},
    {waehle: [
      {text: 'Ich bin bereit!', dann: [
        {kampf: {art: 'arena', name: 'Arenaleiterin Flora', team: [{wesen: 12, lv: 8}, {wesen: 10, lv: 9}, {wesen: 14, lv: 10}], belohnung: 300, hintergrund: 'wiese', musik: 'arena'}},
        {orden: 0},
        {flagge: 'orden1'},
        {sprich: 'flora', text: 'Wunderbar! Deine Partnerschaft trägt Früchte. Der Blütenorden gehört dir.'},
        {sprich: 'flora', text: 'Er ist ein Splitter des ersten Kristalls. Acht davon öffnen das Tor zum Himmelsturm, sagt man.'},
        {sprich: 'flora', text: 'Aber sei auf der Hut. Vorhin waren graue Gestalten am Stadtrand. Sie suchen etwas.'},
        {held: 'freude'},
        {fuehre: 'k1_boss'}
      ]},
      {text: 'Ich brauche noch etwas Zeit.', dann: [
        {sprich: 'flora', text: 'Weise. Ein gut trainiertes Team gewinnt mehr als ein übereiltes. Komm wieder, wenn du bereit bist.'}
      ]}
    ]}
  ]}}
],

'k1_boss': [
  {wenn: {flagge: 'k1_boss_besiegt', dann: [
    {sprich: 'flora', text: 'Der Orden der Stille steckt also hinter den Diebstählen. In Windau sollen sie zuletzt gesehen worden sein.'}
  ], sonst: [
    {effekt: 'schrei'},
    {text: 'Ein Windzug fegt über den Platz. Drei Gestalten in grauen Mänteln umringen den Stadtkristall.'},
    {sprich: 'ordnung', text: 'Keine Sorge, Bürger. Wir nehmen nur, was der Stille gehört. Der Kristall ist zu laut geworden.'},
    {sprich: 'flora', text: 'Lasst den Kristall in Ruhe! Er ist das Herz unserer Stadt!'},
    {denken: 'Graue Mäntel, graue Federn. Das ist der Orden der Stille!'},
    {sprich: 'ordnung', text: 'Ein Kind mit einem Orden? Wie rührend. Stell dich uns, wenn du kannst.'},
    {kampf: {art: 'boss', name: 'Grauer Bote', team: [{wesen: 31, lv: 10}, {wesen: 35, lv: 11}], belohnung: 200, hintergrund: 'wiese', musik: 'boss'}},
    {sprich: 'ordnung', text: 'Tss. Wir haben, was wir brauchen. Die Stille nimmt uns die Angst – und ihr behaltet euren lauten Schmerz.'},
    {text: 'Die grauen Gestalten verschwinden zwischen den Häusern. Der Stadtkristall flackert, aber er erlischt nicht.'},
    {sprich: 'flora', text: 'Sie haben einen Splitter mitgenommen... Danke, dass du eingegriffen hast. Ruh dich am Heilfeld aus.'},
    {sprich: 'flora', text: 'Der Orden der Stille wird wiederkommen. In Windau sollen sie zuletzt gesehen worden sein.'},
    {denken: 'Windau liegt im Norden. Damit habe ich mein nächstes Ziel.'},
    {flagge: 'k1_boss_besiegt'}
  ]}}
],

'k1_dorf1': [
  {sprich: 'dorf', text: 'Hast du die grauen Mäntel gesehen? Sie haben letzte Nacht etwas aus dem Kristallgarten mitgenommen!'},
  {sprich: 'dorf', text: 'Der Orden der Stille, sagen die Leute. Die tragen graue Federn an ihren Kragen.'},
  {denken: 'Graue Federn... wie die auf dem Dorfplatz.'}
],

'k1_dorf2': [
  {sprich: 'dorf', text: 'Früher kam jeden Abend ein Händler aus Windau. Jetzt traut sich keiner mehr über die Hügel.'},
  {sprich: 'dorf', text: 'Wenn du nach Windau willst, nimm den Nordweg. Aber die Windfelder dort sind tückisch!'}
],

'pim_k1': [
  {sprich: 'pim', text: 'Flora kämpft mit Pflanzenwesen. Feuer und Frost sollen gut gegen sie sein!'},
  {sprich: 'pim', text: 'Mein Freund Tom hat heute Morgen vergessen, wo er seine Sandale gelassen hat. Der Kristall ist schuld, sagt Mama.'},
  {sprich: 'pim', text: 'Wenn du einen Orden hast, zeig ihn mir! Bitte!'}
],

// =====================================================================
// KAPITEL 2 – Windhügel und Windau (Wind, Windfelder)
// =====================================================================
'k2_start': [
  {titel: 'Kapitel 2', unter: 'Der Sturmorden', kapitel: 2},
  {text: 'Windhügel. Hier biegen sich die Gräser, und weiße Wolkenfetzen ziehen wie Segel über den Himmel.'},
  {denken: 'Die Windfelder tragen mich einfach mit. Ich muss aufpassen, wo ich lande.'},
  {text: 'Weiter nördlich liegt Windau. Ein Windrad dreht sich träge über der Stadt.'},
  {flagge: 'k2_gestartet'}
],

'k2_trainer1': [
  {wenn: {flagge: 'k2_t1_besiegt', dann: [
    {sprich: 'tim', text: 'Ein Windfeld trägt dich immer geradeaus, bis etwas im Weg steht. Merk dir das, Matrose!'}
  ], sonst: [
    {sprich: 'tim', text: 'Segel hissen! ... Ach, du bist kein Schiff. Schade. Willst du trotzdem kämpfen?'},
    {kampf: {art: 'trainer', name: 'Segler Tim', team: [{wesen: 15, lv: 10}, {wesen: 32, lv: 11}], belohnung: 160, hintergrund: 'wiese', musik: 'kampf'}},
    {sprich: 'tim', text: 'Mast- und Schotbruch! Du bist zäh wie ein Tau.'},
    {flagge: 'k2_t1_besiegt'}
  ]}}
],

'k2_trainer2': [
  {wenn: {flagge: 'k2_t2_besiegt', dann: [
    {sprich: 'ria', text: 'Meine Vorhersage für heute: In Windau weht ein guter Wind für dich.'}
  ], sonst: [
    {sprich: 'ria', text: 'Ich lese das Wetter. Heute sagt es: Ein kräftiger Gegenwind zieht auf!'},
    {kampf: {art: 'trainer', name: 'Wetterkundige Ria', team: [{wesen: 17, lv: 11}, {wesen: 18, lv: 12}], belohnung: 190, hintergrund: 'wiese', musik: 'kampf'}},
    {sprich: 'ria', text: 'Meine Vorhersage war richtig. Der Gegenwind warst du.'},
    {flagge: 'k2_t2_besiegt'}
  ]}}
],

'k2_ankunft': [
  {wenn: {flagge: 'k2_angekommen', dann: [], sonst: [
    {text: 'In Windau drehen sich die Windräder so schnell, dass die Dächer summen. Bunte Drachen hängen von den Balkonen.'},
    {sprich: 'pim', text: 'Schau, mein Drachen steigt! ... Fast. Der Wind lässt heute nach.'},
    {sprich: 'pim', text: 'Die Kristalle in den Windrädern sind ganz blass. Ohne sie dreht sich nichts mehr.'},
    {denken: 'Tobias leitet hier die Arena. Sein Windorden wartet.'},
    {flagge: 'k2_angekommen'}
  ]}}
],

'pim_k2': [
  {sprich: 'pim', text: 'Mika ist schon an mir vorbeigestürmt. Sie hat was von „schnellster Orden aller Zeiten“ gerufen.'},
  {sprich: 'pim', text: 'Ich habe eine Windmühle aus Papier gebastelt. Willst du sie sehen? ... Okay, sie ist ein bisschen schief.'},
  {sprich: 'pim', text: 'Gegen Wind sollen Frost und Elektro stark sein. Hat mir zumindest der alte Herr am Brunnen gesagt.'}
],

'k2_dorf1': [
  {sprich: 'dorf', text: 'Die grauen Mäntel waren hier. Sie haben erzählt, die Stille würde alle Sorgen wegblasen.'},
  {sprich: 'dorf', text: 'Mein Nachbar hat zugehört. Seitdem lächelt er den ganzen Tag, aber irgendwie... leer.'},
  {denken: 'Die Stille nimmt also nicht nur Kristalle.'}
],

'mika2': [
  {wenn: {flagge: 'mika2_besiegt', dann: [
    {sprich: 'mika', text: 'Ich trainiere weiter! Beim nächsten Mal bin ich schneller, versprochen!'}
  ], sonst: [
    {sprich: 'mika', text: 'Na endlich! Ich habe schon den ganzen Ort abgeklappert. Tobias ist unglaublich schnell, aber ich war schneller!'},
    {denken: 'Sie hat also schon einen Orden. Ich muss mich beeilen.'},
    {sprich: 'mika', text: 'Warte... Du hast auch einen? Dann müssen wir sofort klären, wer von uns beiden besser ist!'},
    {waehle: [
      {text: 'Los geht es!', dann: [
        {kampf: {art: 'trainer', name: 'Mika', team: [{wesen: 'mikaStarter', lv: 15}, {wesen: 17, lv: 13}, {wesen: 18, lv: 13}], belohnung: 400, hintergrund: 'wiese', musik: 'kampf'}},
        {sprich: 'mika', text: 'Schon wieder! ... Ich meine, gut. Du bist nicht so schlecht, wie ich dachte.'},
        {sprich: 'mika', text: 'Aber ich werde nicht aufhören. Meine große Schwester hat es nicht bis zum Champion geschafft. Ich schon!'},
        {flagge: 'mika2_besiegt'},
        {denken: 'Ihre Schwester... Davon hat sie noch nie erzählt.'}
      ]},
      {text: 'Später.', dann: [
        {sprich: 'mika', text: 'Pah! Dann eben später. Ich laufe dir sowieso davon!'}
      ]}
    ]}
  ]}}
],

'arena2_tobias': [
  {wenn: {flagge: 'orden2', dann: [
    {sprich: 'tobias', text: 'Der Sturmorden passt zu dir. Und das Windrad dreht sich wieder – langsam, aber es dreht sich!'}
  ], sonst: [
    {sprich: 'tobias', text: 'Heda, Reisende! Der Wind hat dich hergeweht. Ich bin Tobias, Herr über Sturm und Segel.'},
    {sprich: 'tobias', text: 'Meine Auramon sind schnell wie Böen. Wer sie besiegen will, braucht mehr als Kraft – nämlich einen klaren Kopf!'},
    {waehle: [
      {text: 'Ich bin bereit!', dann: [
        {kampf: {art: 'arena', name: 'Arenaleiter Tobias', team: [{wesen: 17, lv: 13}, {wesen: 18, lv: 14}, {wesen: 15, lv: 15}], belohnung: 450, hintergrund: 'wiese', musik: 'arena'}},
        {orden: 1},
        {flagge: 'orden2'},
        {sprich: 'tobias', text: 'Haha! Da hat mich der Wind doch glatt umgeblasen! Der Sturmorden gehört dir.'},
        {sprich: 'tobias', text: 'Pass auf: Der Orden der Stille war vorhin oben am Windrad. Sie haben einen der Kristallflügel abmontiert.'},
        {denken: 'Schon wieder der Orden.'},
        {held: 'ruhe'},
        {fuehre: 'k2_boss'}
      ]},
      {text: 'Erst noch etwas trainieren.', dann: [
        {sprich: 'tobias', text: 'Gute Einstellung! Der Wind wartet nicht, aber er verzeiht auch mal.'}
      ]}
    ]}
  ]}}
],

'k2_boss': [
  {wenn: {flagge: 'k2_boss_besiegt', dann: [
    {sprich: 'tobias', text: 'Sie sind zur Küste gezogen, nach Möwenhafen. Dort soll eine Kapitänin das Kommando haben.'}
  ], sonst: [
    {effekt: 'schrei'},
    {text: 'Auf dem Windrad über der Stadt stehen graue Gestalten. Eine hält einen leuchtenden Kristallflügel in der Hand.'},
    {sprich: 'ordnung', text: 'Ihr habt einen Orden? Wie niedlich. Wir nehmen lieber etwas, das mehr wiegt.'},
    {sprich: 'tobias', text: 'Das ist unser Windrad! Ohne den Flügel steht ganz Windau still!'},
    {denken: 'Sie sehen nicht aus wie gewöhnliche Diebe. Sie wirken... überzeugt.'},
    {kampf: {art: 'boss', name: 'Graue Botin', team: [{wesen: 35, lv: 15}, {wesen: 36, lv: 16}], belohnung: 350, hintergrund: 'wiese', musik: 'boss'}},
    {sprich: 'ordnung', text: 'Ihr versteht es nicht. Die Stille ist ein Geschenk. Eines Tages werdet ihr uns danken.'},
    {text: 'Die Graue Botin lässt den Kristallflügel los. Tobias fängt ihn im Wind auf.'},
    {sprich: 'tobias', text: 'Danke! ... Sie haben etwas gemurmelt von der Küste. Möwenhafen.'},
    {denken: 'Möwenhafen also. Der Weg führt nach Osten.'},
    {flagge: 'k2_boss_besiegt'}
  ]}}
],

// =====================================================================
// KAPITEL 3 – Kristallküste und Möwenhafen (Wasser, Zeitschalter)
// =====================================================================
'k3_start': [
  {titel: 'Kapitel 3', unter: 'Das Lied der stillen Menge', kapitel: 3},
  {text: 'Die Kristallküste. Möwen kreischen, Salz liegt in der Luft, und das Meer glitzert wie zersplittertes Glas.'},
  {denken: 'Ein Zeitschalter... Das Tor bleibt nur kurz offen. Ich muss zügig laufen.'},
  {text: 'Hinter den Klippen leuchtet ein Leuchtturm. Dort liegt Möwenhafen.'},
  {flagge: 'k3_gestartet'}
],

'k3_trainer1': [
  {wenn: {flagge: 'k3_t1_besiegt', dann: [
    {sprich: 'sanna', text: 'Die Zeit läuft, sobald du den Schalter trittst. Nicht stehen bleiben, ja?'}
  ], sonst: [
    {sprich: 'sanna', text: 'Vorsicht, die Netze! ... Ach, du bist keine Möwe. Willst du etwa kämpfen?'},
    {kampf: {art: 'trainer', name: 'Netzflickerin Sanna', team: [{wesen: 19, lv: 14}, {wesen: 33, lv: 15}], belohnung: 280, hintergrund: 'klippe', musik: 'kampf'}},
    {sprich: 'sanna', text: 'Meine Netze waren zu langsam. Deine Auramon sind flink wie Fische!'},
    {flagge: 'k3_t1_besiegt'}
  ]}}
],

'k3_trainer2': [
  {wenn: {flagge: 'k3_t2_besiegt', dann: [
    {sprich: 'ole', text: 'In Möwenhafen treiben sich komische Gestalten herum. Pass auf dich auf.'}
  ], sonst: [
    {sprich: 'ole', text: 'Ich segle, seit ich laufen kann. Der Orden der Stille? Die waren neulich hier. Seltsame Leute.'},
    {kampf: {art: 'trainer', name: 'Fischer Ole', team: [{wesen: 6, lv: 15}, {wesen: 20, lv: 16}], belohnung: 320, hintergrund: 'klippe', musik: 'kampf'}},
    {sprich: 'ole', text: 'So ein Fang! Du hättest Fischer werden können.'},
    {flagge: 'k3_t2_besiegt'}
  ]}}
],

'k3_ankunft': [
  {wenn: {flagge: 'k3_angekommen', dann: [], sonst: [
    {text: 'Möwenhafen: bunte Boote, Salzfässer und ein Leuchtturm mit erloschener Laterne. Auf dem Marktplatz steht ein Rednerpult.'},
    {sprich: 'pim', text: 'Die Leute hier sind so ruhig. Fast zu ruhig. Niemand lacht, niemand streitet.'},
    {sprich: 'pim', text: 'Die alte Frau im Leuchtturm hat mich eingeladen. Sie hat etwas über ein Lichtwesen erzählt...'},
    {denken: 'Maris leitet die Arena am Hafenbecken. Und irgendwo hier treibt der Orden sein Unwesen.'},
    {flagge: 'k3_angekommen'}
  ]}}
],

'pim_k3': [
  {sprich: 'pim', text: 'Meine Eltern haben sich früher oft gezankt. Jetzt streiten sie gar nicht mehr. Ist das gut?'},
  {sprich: 'pim', text: 'Der Orden verteilt hier graue Bändchen. Wer eins trägt, sagt, alles sei „so schön still“.'}
],

'k3_dorf1': [
  {sprich: 'dorf', text: 'Der Orden der Stille? Nein, nein, das sind keine Diebe. Sie haben mir geholfen, meine Sorgen loszuwerden.'},
  {sprich: 'dorf', text: 'Seitdem fühle ich mich leicht. Manchmal weiß ich gar nicht mehr, warum ich früher geweint habe.'},
  {denken: 'Sie klingen glücklich. Und trotzdem läuft es mir kalt den Rücken hinunter.'}
],

'lume1': [
  {wenn: {flagge: 'lume1', dann: [
    {sprich: 'leuchtturm', text: 'Ein Licht, das jemand sieht, hört nie ganz auf zu leuchten.'}
  ], sonst: [
    {sprich: 'leuchtturm', text: 'Komm näher, Kind. Der Leuchtturm ist dunkel, seit die Kristalle schwächer werden. Aber ich habe etwas, das nicht erlischt.'},
    {sprich: 'leuchtturm', text: 'Eine Erinnerung. Sie gehört zu einem Mann, der hier einst mit einem kleinen Lichtwesen vorbeikam.'},
    {sprich: 'leuchtturm', text: 'Er war Arenaleiter im Frostpass. Veyr hieß er. Und sein Lume leuchtete so hell, dass die Möwen nachts ihren Weg fanden.'},
    {sprich: 'leuchtturm', text: 'Lume hat mit ihm gelacht. Es hat ihm die Haare zerzaust und sich in seiner Kapuze versteckt.'},
    {lume: 1},
    {denken: 'Veyr... der Anführer des Ordens der Stille? So hat er also einmal gelacht.'},
    {sprich: 'leuchtturm', text: 'Diese Erinnerung habe ich all die Jahre gehütet. Nimm du sie mit dir. Vielleicht braucht er sie eines Tages.'},
    {held: 'freude'}
  ]}}
],

'arena3_maris': [
  {wenn: {flagge: 'orden3', dann: [
    {sprich: 'maris', text: 'Der Wellenorden steht dir gut. Der Hafen ist ruhiger geworden, seit du hier warst.'}
  ], sonst: [
    {sprich: 'maris', text: 'Willkommen am Hafenbecken. Ich bin Maris. Die Gezeiten gehorchen mir – zumindest in meiner Arena.'},
    {sprich: 'maris', text: 'In Möwenhafen ist es gerade still geworden. Zu still. Aber meine Auramon sind noch wach! Zeig mir dein Können.'},
    {waehle: [
      {text: 'Ich bin bereit!', dann: [
        {kampf: {art: 'arena', name: 'Arenaleiterin Maris', team: [{wesen: 19, lv: 17}, {wesen: 6, lv: 18}, {wesen: 20, lv: 19}], belohnung: 600, hintergrund: 'meer', musik: 'arena'}},
        {orden: 2},
        {flagge: 'orden3'},
        {sprich: 'maris', text: 'Sauber gekämpft! Der Wellenorden gehört dir. Möge deine Reise ruhige Seen behalten.'},
        {sprich: 'maris', text: 'Ich habe gesehen, wie der Orden eine Kiste zum Kai geschleppt hat. Eine Kapitänin soll das Kommando haben.'},
        {denken: 'Jule also. Ob sie gerade am Kai ist?'},
        {held: 'ruhe'},
        {fuehre: 'k3_boss'}
      ]},
      {text: 'Ich brauche noch etwas Zeit.', dann: [
        {sprich: 'maris', text: 'Die Gezeiten warten nicht, aber ich tue es. Komm wieder, wenn du bereit bist.'}
      ]}
    ]}
  ]}}
],

'k3_boss': [
  {wenn: {flagge: 'k3_boss_besiegt', dann: [
    {sprich: 'maris', text: 'Jule ist mit ihrem Schiff in Richtung Frostpass gefahren. Der Weg nach Norden steht dir offen.'}
  ], sonst: [
    {effekt: 'schrei'},
    {text: 'Am Kai legt ein dunkles Schiff an. Graue Mäntel tragen Kisten an Bord. Eine Frau mit Kapitänsmütze beaufsichtigt sie.'},
    {sprich: 'jule', text: 'Beeilung, Leute! Der Kristall kommt unter Deck. Die Stille wartet nicht.'},
    {denken: 'Das muss Kapitänin Jule sein. Mika hat von ihr erzählt.'},
    {sprich: 'jule', text: 'Du bist also der Neue mit den Orden? Hm. Marionetten der Arenen. Ihr haltet die Welt laut und schmerzhaft.'},
    {sprich: 'maris', text: 'Ihr nehmt unseren Hafenkristall! Und die Leute hier haben euch auch noch zugejubelt!'},
    {sprich: 'jule', text: 'Sie haben uns zugejubelt, weil wir ihnen helfen. Frag sie doch, wann sie das letzte Mal wegen etwas weinen mussten.'},
    {denken: 'Auf dem Kai stehen Menschen und nicken. Manche lächeln. Manche sehen aus, als hätten sie das Weinen verlernt.'},
    {kampf: {art: 'boss', name: 'Kapitänin Jule', team: [{wesen: 35, lv: 19}, {wesen: 37, lv: 20}], belohnung: 500, hintergrund: 'klippe', musik: 'boss'}},
    {sprich: 'jule', text: 'Nicht schlecht. Aber du kämpfst für eine Welt, die weh tut. Wir wollen eine, in der niemand mehr Angst hat.'},
    {sprich: 'jule', text: 'Nächster Halt: Frostpass. Dort werden wir sehen, wem die Leute wirklich folgen.'},
    {text: 'Das Schiff legt ab. Jule blickt noch einmal zurück – und für einen Augenblick wirkt sie unsicher.'},
    {sprich: 'maris', text: 'Der Hafenkristall ist noch da, aber seine Kraft schwindet. Danke, dass du gekämpft hast.'},
    {sprich: 'maris', text: 'Zieh weiter in den Frostpass. Ich passe auf Möwenhafen auf.'},
    {denken: 'Frostpass. Der Ort, an dem Veyr früher Arenaleiter war.'},
    {flagge: 'k3_boss_besiegt'}
  ]}}
],

// =====================================================================
// KAPITEL 4 – Frostpfad und Frostpass (Frost, Schiebefels)
// =====================================================================
'k4_start': [
  {titel: 'Kapitel 4', unter: 'Der Preis der Stille', kapitel: 4},
  {text: 'Der Frostpfad. Jeder Atemzug wird zu einer kleinen Wolke, und der Schnee knirscht unter den Stiefeln.'},
  {denken: 'Ein Fels auf einer Druckplatte... Wenn ich ihn hinaufschiebe, öffnet sich das Tor.'},
  {text: 'Oben auf dem Pass liegt Frostpass. Früher war Veyr hier Arenaleiter.'},
  {flagge: 'k4_gestartet'}
],

'k4_trainer1': [
  {wenn: {flagge: 'k4_t1_besiegt', dann: [
    {sprich: 'nils', text: 'Schieb den Fels immer Stück für Stück. Und pass auf, dass er nicht in eine Ecke rutscht!'}
  ], sonst: [
    {sprich: 'nils', text: 'Brrr! Ich bin Nils, Schneeläufer. Kämpfe halten hier oben wenigstens warm!'},
    {kampf: {art: 'trainer', name: 'Schneeläufer Nils', team: [{wesen: 24, lv: 19}, {wesen: 23, lv: 20}], belohnung: 400, hintergrund: 'schnee', musik: 'kampf'}},
    {sprich: 'nils', text: 'Warm geworden! Danke für den Kampf.'},
    {flagge: 'k4_t1_besiegt'}
  ]}}
],

'k4_trainer2': [
  {wenn: {flagge: 'k4_t2_besiegt', dann: [
    {sprich: 'ina', text: 'In Frostpass ist es still geworden. Nicht friedlich still. Eher... vergessen still.'}
  ], sonst: [
    {sprich: 'ina', text: 'Ich bewache den Pfad. Der Orden war hier oben – mit einer Kiste voller Kristallsplitter.'},
    {kampf: {art: 'trainer', name: 'Frostwächterin Ina', team: [{wesen: 36, lv: 20}, {wesen: 22, lv: 21}], belohnung: 450, hintergrund: 'schnee', musik: 'kampf'}},
    {sprich: 'ina', text: 'Stark. Du könntest oben in Frostpass gebraucht werden.'},
    {flagge: 'k4_t2_besiegt'}
  ]}}
],

'k4_ankunft': [
  {wenn: {flagge: 'k4_angekommen', dann: [], sonst: [
    {text: 'Frostpass: verschneite Dächer, Eiszapfen an den Laternen und ein großer Platz mit einem erloschenen Kristallbrunnen.'},
    {sprich: 'pim', text: 'Hier ist es so kalt, dass meine Worte einfrieren. Aber die Menschen sind noch kälter.'},
    {sprich: 'pim', text: 'Mein Freund Tik hat heute Morgen sein eigenes Auramon nicht mehr erkannt. Es stand direkt neben ihm.'},
    {denken: 'Die Stille nimmt den Menschen also sogar ihre Erinnerungen an ihre Partner.'},
    {flagge: 'k4_angekommen'}
  ]}}
],

'pim_k4': [
  {sprich: 'pim', text: 'Tik weint nicht mal. Er sagt nur: „War da nicht mal ein Auramon?“ Das ist schlimmer als Weinen.'},
  {sprich: 'pim', text: 'Jorin ist nett. Er hat mir eine heiße Schokolade gegeben. Aber seine Augen sind traurig.'}
],

'mika3': [
  {wenn: {flagge: 'mika3_besiegt', dann: [
    {sprich: 'mika', text: 'Mein Team ist stark. Aber... kann ein Team stark sein, wenn man sich nicht mal an seine Namen erinnert? Blöde Frage.'}
  ], sonst: [
    {sprich: 'mika', text: 'Du schon wieder! Ich habe hier oben einen Orden geholt. Und ich habe etwas Seltsames gesehen.'},
    {sprich: 'mika', text: 'Die Leute hier vergessen ihre eigenen Auramon! Das ist doch nicht normal, oder?'},
    {denken: 'Mika klingt zum ersten Mal unsicher.'},
    {sprich: 'mika', text: 'Komm, ein Kampf. Dann muss ich nicht so viel nachdenken!'},
    {waehle: [
      {text: 'Los geht es!', dann: [
        {kampf: {art: 'trainer', name: 'Mika', team: [{wesen: 'mikaStarter', lv: 23}, {wesen: 18, lv: 21}, {wesen: 33, lv: 22}], belohnung: 650, hintergrund: 'schnee', musik: 'kampf'}},
        {sprich: 'mika', text: 'Schon wieder verloren... Weißt du, was komisch ist? Ich weiß, dass mein Partner hier ist, aber ich kann mich nicht an unseren ersten Tag erinnern.'},
        {sprich: 'mika', text: 'Das macht mir Angst. Und ich hasse es, Angst zu haben.'},
        {flagge: 'mika3_besiegt'},
        {denken: 'Mika hat also dieselbe Sorge wie ich.'}
      ]},
      {text: 'Später.', dann: [
        {sprich: 'mika', text: 'Fein. Aber weich mir nicht aus! Ich bin hier oben, falls du mich suchst.'}
      ]}
    ]}
  ]}}
],

'arena4_jorin': [
  {wenn: {flagge: 'orden4', dann: [
    {sprich: 'jorin', text: 'Der Eisorden gehört dir. Veyr hätte sich gefreut... Nein, vielleicht auch nicht. Wer weiß das noch.'}
  ], sonst: [
    {sprich: 'jorin', text: 'Willkommen in Frostpass. Ich bin Jorin. Ich habe die Arena von einem großen Mann übernommen, über den hier niemand mehr sprechen will.'},
    {sprich: 'jorin', text: 'Meine Eiswesen halten die Kälte aus, die der Orden über unsere Herzen bringt. Zeig mir, dass du wärmer bist!'},
    {waehle: [
      {text: 'Ich bin bereit!', dann: [
        {kampf: {art: 'arena', name: 'Arenaleiter Jorin', team: [{wesen: 24, lv: 22}, {wesen: 23, lv: 23}, {wesen: 22, lv: 24}], belohnung: 800, hintergrund: 'schnee', musik: 'arena'}},
        {orden: 3},
        {flagge: 'orden4'},
        {sprich: 'jorin', text: 'Stark! Der Eisorden gehört dir. Du hast mehr Wärme als der halbe Pass.'},
        {sprich: 'jorin', text: 'Der Orden ist wieder hier. Sie haben einen unserer Bürger mitgenommen – er konnte sich an sein eigenes Auramon nicht mehr erinnern.'},
        {held: 'erschrocken'},
        {fuehre: 'k4_boss'}
      ]},
      {text: 'Ich brauche noch etwas Zeit.', dann: [
        {sprich: 'jorin', text: 'In der Arena ist es wärmer als draußen. Trainiere, so lange du magst.'}
      ]}
    ]}
  ]}}
],

'k4_boss': [
  {wenn: {flagge: 'k4_boss_besiegt', dann: [
    {sprich: 'jorin', text: 'Jule hat sich nicht wehren können. Sie hat nur dagestanden und zugehört. Sie zweifelt.'}
  ], sonst: [
    {effekt: 'schrei'},
    {text: 'Auf dem Brunnenplatz steht Jule mit zwei Ordensleuten. Vor ihnen kniet ein Mann und starrt auf ein kleines Auramon, als sähe er es zum ersten Mal.'},
    {sprich: 'ordnung', text: 'Siehst du? Er erinnert sich nicht mehr an seinen Schmerz. Er erinnert sich nicht mehr an gestern. Ist das nicht Gnade?'},
    {sprich: 'dorf', text: 'Ich... ich habe ein Auramon? Seit wann das? Warum fühle ich gar nichts?'},
    {denken: 'Das ist der Preis. Die Stille nimmt nicht nur Sorgen. Sie nimmt alles, was uns mit unseren Partnern verbindet.'},
    {sprich: 'jule', text: 'Genug. Wir haben, was wir wollten. Rückzug.'},
    {sprich: 'jule', text: '... Und du. Du solltest uns hassen. Warum schaust du mich so an, als wärst du traurig?'},
    {denken: 'Weil sie gerade etwas gesehen hat, das sie nicht vergessen kann.'},
    {text: 'Jule dreht sich um und geht. Ihre Schritte sind langsamer als die ihrer Begleiter.'},
    {sprich: 'jorin', text: 'Sie hat einen Splitter mitgenommen und den Mann zurückgelassen. Wir müssen ihm helfen, sich zu erinnern.'},
    {sprich: 'jorin', text: 'Der Orden zieht weiter nach Glutstatt, in die heißen Klüfte. Und der Name Veyr fiel dabei. Der Mann, der einst hier Arenaleiter war.'},
    {denken: 'Veyr. Ich muss wissen, was in ihm vorgeht.'},
    {flagge: 'k4_boss_besiegt'}
  ]}}
],

// =====================================================================
// KAPITEL 5 – Glutkluft und Glutstatt (Feuer, Lichtbrücken)
// =====================================================================
'k5_start': [
  {titel: 'Kapitel 5', unter: 'Die Asche des Anfangs', kapitel: 5},
  {text: 'Die Glutkluft. Warme Luft schlägt dir entgegen, Ascheflocken treiben wie graue Schmetterlinge durch die Luft.'},
  {denken: 'Der Brückenschalter schaltet die Lichtbrücken um. Mal sind sie da, mal nicht.'},
  {text: 'Hinter den Klüften glimmt Glutstatt. Man sagt, dort kennt man die Geschichte des Frostpasses.'},
  {flagge: 'k5_gestartet'}
],

'k5_trainer1': [
  {wenn: {flagge: 'k5_t1_besiegt', dann: [
    {sprich: 'herta', text: 'Ein Schalter, der Brücken ein- und ausschaltet? Da musst du aufpassen, dass du nicht plötzlich im Leeren stehst.'}
  ], sonst: [
    {sprich: 'herta', text: 'Heiß hier, was? Ich bin Herta, Schmiedin. Meine Auramon schmieden dir ein Feuer, das sich gewaschen hat!'},
    {kampf: {art: 'trainer', name: 'Schmiedin Herta', team: [{wesen: 25, lv: 23}, {wesen: 27, lv: 24}], belohnung: 550, hintergrund: 'glut', musik: 'kampf'}},
    {sprich: 'herta', text: 'Gut geschmiedet! Dein Team hält was aus.'},
    {flagge: 'k5_t1_besiegt'}
  ]}}
],

'k5_trainer2': [
  {wenn: {flagge: 'k5_t2_besiegt', dann: [
    {sprich: 'kuno', text: 'Die Lichtbrücken halten nur, solange der Schalter an ist. Ein Tritt, und alles ändert sich.'}
  ], sonst: [
    {sprich: 'kuno', text: 'Ich bin Kuno, Bergführer. Hier oben kenne ich jeden Stein – und jeden, der Ärger macht.'},
    {kampf: {art: 'trainer', name: 'Bergführer Kuno', team: [{wesen: 26, lv: 24}, {wesen: 34, lv: 25}], belohnung: 600, hintergrund: 'glut', musik: 'kampf'}},
    {sprich: 'kuno', text: 'Nicht übel. In Glutstatt wirst du noch stärkere Gegner finden.'},
    {flagge: 'k5_t2_besiegt'}
  ]}}
],

'k5_ankunft': [
  {wenn: {flagge: 'k5_angekommen', dann: [], sonst: [
    {text: 'Glutstatt: dunkle Steinhäuser mit glühenden Fenstern. In der Mitte ein Platz, auf dem ein alter Mann aus einem Buch vorliest.'},
    {sprich: 'pim', text: 'Der Mann da liest Geschichten vor. Alle hören zu, als wäre es das erste Mal.'},
    {sprich: 'pim', text: 'Oben am Vulkan soll der Orden ein Lager haben. Ich habe Angst, aber ich will trotzdem wissen, was da passiert.'},
    {denken: 'Bri ist die Arenaleiterin hier. Und auf dem Platz sammelt jemand Erinnerungen.'},
    {flagge: 'k5_angekommen'}
  ]}}
],

'pim_k5': [
  {sprich: 'pim', text: 'Der Chronist sagt, Erinnerungen sind wie Glut. Wenn man sie teilt, werden sie wieder warm.'},
  {sprich: 'pim', text: 'Bri hat mir verboten, in die Klüfte zu gehen. Aber du bist groß, du darfst bestimmt!'}
],

'k5_dorf1': [
  {sprich: 'dorf', text: 'Veyr? Der war früher Arenaleiter im Frostpass. Ein ruhiger Mann, aber seine Auramon haben ihn geliebt.'},
  {sprich: 'dorf', text: 'Dann kam der Kristallunfall. Danach hat man ihn hier kaum noch gesehen. Nur noch graue Mäntel.'}
],

'lume2': [
  {wenn: {flagge: 'lume2', dann: [
    {sprich: 'chronist', text: 'Erinnerungen sind wie Glut. Geteilt wärmen sie doppelt.'}
  ], sonst: [
    {sprich: 'chronist', text: 'Ah, ein Reisender mit offenen Augen. Ich sammle Erinnerungen aus der ganzen Welt. Möchtest du eine hören?'},
    {sprich: 'chronist', text: 'Vor langer Zeit wanderte ein Arenaleiter namens Veyr durch diese Klüfte. Bei ihm war Lume, ein kleines Lichtwesen.'},
    {sprich: 'chronist', text: 'Lume war scheu. Es versteckte sich in Veyrs Kapuze und leuchtete nur, wenn Veyr lachte. Also lachte Veyr oft.'},
    {sprich: 'chronist', text: 'Am Rand der Glutkluft fanden sie einen Kristall, der noch nie jemand gesehen hatte. Veyr wollte ihn erforschen. Lume wollte ihn nur beschützen.'},
    {lume: 2},
    {denken: 'Sie waren Freunde. Richtig gute Freunde.'},
    {sprich: 'chronist', text: 'Die Erinnerung ist jetzt deine. Trag sie zu dem, der sie am meisten braucht.'},
    {held: 'ruhe'}
  ]}}
],

'arena5_bri': [
  {wenn: {flagge: 'orden5', dann: [
    {sprich: 'bri', text: 'Der Flammenorden steht dir gut! Und die Fenster in Glutstatt brennen wieder etwas heller.'}
  ], sonst: [
    {sprich: 'bri', text: 'Heiße Begrüßung! Ich bin Bri, und ich brenne für meine Arena – im wahrsten Sinne.'},
    {sprich: 'bri', text: 'Meine Feuerwesen sind wild, aber treu. Wer mit ihnen umgehen kann, hat sich den Orden verdient!'},
    {waehle: [
      {text: 'Ich bin bereit!', dann: [
        {kampf: {art: 'arena', name: 'Arenaleiterin Bri', team: [{wesen: 25, lv: 26}, {wesen: 26, lv: 27}, {wesen: 27, lv: 28}], belohnung: 1000, hintergrund: 'glut', musik: 'arena'}},
        {orden: 4},
        {flagge: 'orden5'},
        {sprich: 'bri', text: 'Mensch, bist du heiß! Der Flammenorden gehört dir.'},
        {sprich: 'bri', text: 'Der Orden der Stille war vorhin oben am Krater. Und dieser Mann mit der ruhigen Stimme war persönlich dabei.'},
        {denken: 'Veyr. Er ist hier.'},
        {held: 'ruhe'},
        {fuehre: 'k5_boss'}
      ]},
      {text: 'Ich brauche noch etwas Zeit.', dann: [
        {sprich: 'bri', text: 'Klar! Ein Feuer entzündet man nicht mit Gewalt. Komm wieder, wenn du lodierst!'}
      ]}
    ]}
  ]}}
],

'k5_boss': [
  {wenn: {flagge: 'k5_boss_besiegt', dann: [
    {sprich: 'bri', text: 'Veyr ist nach Süden gezogen, in den Steinbruch. Oda aus Lindenfurt soll dort gesehen worden sein.'}
  ], sonst: [
    {effekt: 'schrei'},
    {text: 'Am Kraterrand steht ein schlanker Mann mit silbernem Kragen. Neben ihm flackert eine kleine, müde Lichtkugel.'},
    {sprich: 'ordnung', text: 'Meister Veyr! Der junge Herausforderer mit den Orden ist hier!'},
    {sprich: 'veyr', text: 'Ich weiß. Sei unbesorgt, wir tun niemandem weh. Wir nehmen nur die Last von euch.'},
    {sprich: 'veyr', text: 'Du trägst fünf Orden. Beeindruckend. Weißt du, was ich vor langer Zeit in Frostpass getan habe?'},
    {denken: 'Er spricht so ruhig. Als würde er über das Wetter reden.'},
    {sprich: 'veyr', text: 'Ich war Arenaleiter. Und ich hatte einen Freund, Lume. Ein Lichtwesen, das nur für mich leuchtete.'},
    {sprich: 'veyr', text: 'Bei einem Kristallunfall erlosch Lume. Ich habe geschrien. Und niemand konnte mir helfen. Nicht die Kristalle, nicht die Menschen.'},
    {sprich: 'veyr', text: 'Seitdem weiß ich: Solange Aura da ist, gibt es Schmerz. Also nehme ich die Aura. Und niemand muss mehr so leiden wie ich.'},
    {held: 'erschrocken'},
    {waehle: [
      {text: 'Aber Liebe und Schmerz gehören zusammen!', dann: [
        {sprich: 'veyr', text: 'Eine schöne Antwort. Sie klingt nach einem Kind, das noch nie wirklich verloren hat.'}
      ]},
      {text: 'Lume würde das nicht wollen.', dann: [
        {sprich: 'veyr', text: 'Du weißt gar nichts über Lume. Kein Einziger von euch erinnert sich noch an es.'}
      ]}
    ]},
    {sprich: 'ordnung', text: 'Meister, soll ich den Herausforderer aufhalten?'},
    {sprich: 'veyr', text: 'Lass gut sein. Ein kleiner Kampf unter Männern der Stille? Nein. Zeig, was du kannst, Kind.'},
    {kampf: {art: 'boss', name: 'Grauer Bote', team: [{wesen: 35, lv: 26}, {wesen: 36, lv: 26}, {wesen: 31, lv: 27}], belohnung: 1100, hintergrund: 'glut', musik: 'boss'}},
    {sprich: 'veyr', text: 'Genug. Wir haben hier nichts mehr zu suchen. Der letzte Kristall liegt im Steinbruch. Ich werde warten.'},
    {text: 'Veyr steigt die Stufen hinab. Die müde Lichtkugel folgt ihm. Einen Moment lang wirkt sie größer, als sie ist.'},
    {denken: 'Veyr... Was ist damals wirklich passiert?'},
    {sprich: 'bri', text: 'Er ist nach Süden gezogen, in den Steinbruch. Und Oda aus Lindenfurt soll dort gesehen worden sein.'},
    {denken: 'Oda? Was hat Tante Oda mit all dem zu tun?'},
    {flagge: 'k5_boss_besiegt'}
  ]}}
],

// =====================================================================
// KAPITEL 6 – Steinbruch und Steinfurt (Fels, Aura-Pfad)
// =====================================================================
'k6_start': [
  {titel: 'Kapitel 6', unter: 'Der Stein, der alles trug', kapitel: 6},
  {text: 'Der Steinbruch. Staub hängt in der Luft, und überall leuchten kleine Lichtkristalle aus dem Gestein.'},
  {denken: 'Der Aura-Pfad ist nur in der Nähe eines Lichtkristalls begehbar. Ich muss mich von Licht zu Licht tasten.'},
  {text: 'Nördlich liegt Steinfurt, die Stadt der Steinmetze. Dort soll Oda gesehen worden sein.'},
  {flagge: 'k6_gestartet'}
],

'k6_trainer1': [
  {wenn: {flagge: 'k6_t1_besiegt', dann: [
    {sprich: 'bert', text: 'Der Aura-Pfad hält nur in der Nähe eines Lichtkristalls. Bleib immer schön dicht am Licht!'}
  ], sonst: [
    {sprich: 'bert', text: 'Ich meißle hier Steine seit dreißig Jahren. Ein Kampf lockert die Arme!'},
    {kampf: {art: 'trainer', name: 'Steinmetz Bert', team: [{wesen: 29, lv: 27}, {wesen: 30, lv: 28}], belohnung: 700, hintergrund: 'fels', musik: 'kampf'}},
    {sprich: 'bert', text: 'Stabil wie ein Findling! Weiter so.'},
    {flagge: 'k6_t1_besiegt'}
  ]}}
],

'k6_trainer2': [
  {wenn: {flagge: 'k6_t2_besiegt', dann: [
    {sprich: 'mira', text: 'In Steinfurt wohnt eine Witwe, die alles über den alten Kristallunfall weiß. Besuche sie.'}
  ], sonst: [
    {sprich: 'mira', text: 'Ich untersuche das Gestein hier. Der Orden hat Löcher in die Auraadern gebohrt – mit Kristallsplittern.'},
    {kampf: {art: 'trainer', name: 'Geologin Mira', team: [{wesen: 31, lv: 28}, {wesen: 33, lv: 29}], belohnung: 750, hintergrund: 'fels', musik: 'kampf'}},
    {sprich: 'mira', text: 'Nicht schlecht. Du hast ein Auge für Schwachstellen.'},
    {flagge: 'k6_t2_besiegt'}
  ]}}
],

'k6_ankunft': [
  {wenn: {flagge: 'k6_angekommen', dann: [], sonst: [
    {text: 'Steinfurt: hohe Häuser aus grauem Stein, dazwischen Werkstätten und ein Platz mit einem steinernen Aurakristall.'},
    {sprich: 'pim', text: 'Oda ist hier! Ich habe sie gesehen. Sie sieht so aus, als hätte sie etwas Schweres getragen.'},
    {sprich: 'pim', text: 'Meine Mama sagt, in Steinfurt wird nichts vergessen. Die Steine erinnern sich an alles.'},
    {denken: 'Oda ist hier. Ich muss sie finden.'},
    {flagge: 'k6_angekommen'}
  ]}}
],

'pim_k6': [
  {sprich: 'pim', text: 'Oda hat geweint. Erwachsene weinen doch sonst nie, oder?'},
  {sprich: 'pim', text: 'Die Witwe am Brunnen kennt eine Geschichte über ein Lichtwesen. Sie will sie nur jemandem erzählen, der zuhört.'}
],

'k6_oda': [
  {wenn: {flagge: 'k6_oda_gesprochen', dann: [
    {sprich: 'oda', text: 'Geh weiter, Kleines. Ich ruhe mich noch ein wenig aus. Und dann räume ich auf, was ich angerichtet habe.'}
  ], sonst: [
    {sprich: 'oda', text: 'Da bist du ja. Ich wusste, dass du mich findest.'},
    {sprich: 'oda', text: 'Setz dich zu mir, wenn du magst. Der Brunnen hier ist kalt, aber die Geschichte ist heiß.'},
    {sprich: 'oda', text: 'Veyr und ich haben zusammen an einem Kristall geforscht. Er wollte die Aura stärker machen, damit anderen nie geschieht, was ihm geschehen ist.'},
    {sprich: 'oda', text: 'Ich habe die Formel geliefert. Wir wussten nicht, dass der Kristall sie nicht erträgt. Als er zerbrach, war Lume direkt daneben.'},
    {denken: 'Tante Oda... Sie war dabei.'},
    {sprich: 'oda', text: 'Ich habe jahrelang geschwiegen. Nicht weil ich dich belügen wollte. Sondern weil ich es selbst nicht ertragen habe.'},
    {waehle: [
      {text: 'Danke, dass du es mir sagst.', dann: [
        {sprich: 'oda', text: 'Ach, Kleines. Du bist mir schon jetzt ein Stück voraus. Ich bin stolz auf dich.'}
      ]},
      {text: 'Wir finden einen Weg, es wiedergutzumachen.', dann: [
        {sprich: 'oda', text: 'Gemeinsam? Ja. Das klingt nach einem Plan, der besser ist als mein alter.'}
      ]}
    ]},
    {held: 'ruhe'},
    {flagge: 'k6_oda_gesprochen'}
  ]}}
],

'lume3': [
  {wenn: {flagge: 'lume3', dann: [
    {sprich: 'witwe', text: 'Steine vergessen nicht. Und wahre Freundschaft auch nicht.'}
  ], sonst: [
    {sprich: 'witwe', text: 'Du bist das Kind von Oda? Ich habe auf dich gewartet. Mein Mann war Steinmetz in Frostpass.'},
    {sprich: 'witwe', text: 'Am Tag des Unglücks brachte Veyr Lume zu uns in die Werkstatt. Es war nur noch ein kleiner Funke.'},
    {sprich: 'witwe', text: 'Veyr hat es gehalten und gesagt: „Nur noch ein bisschen. Nur noch einmal leuchten.“ Und Lume hat versucht, für ihn zu leuchten.'},
    {sprich: 'witwe', text: 'Dann wurde es still. Veyr hat es nicht losgelassen. Stundenlang. Erst als Oda kam, hat er es wegsperren lassen.'},
    {sprich: 'witwe', text: 'Er wollte nie, dass jemand wieder so fühlt wie er in diesem Moment. Das ist es, was er wirklich will. Nicht Macht. Nur ein Ende des Schmerzes.'},
    {lume: 3},
    {denken: 'Jetzt verstehe ich Veyr. Und ich verstehe, warum Oda so lange geschwiegen hat.'},
    {sprich: 'witwe', text: 'Nimm diese Erinnerung mit. Er braucht sie mehr als mein alter Stein.'},
    {held: 'freude'}
  ]}}
],

'arena6_gneis': [
  {wenn: {flagge: 'orden6', dann: [
    {sprich: 'gneis', text: 'Der Felsorden steht dir gut. Ein Fundament, auf das man bauen kann.'}
  ], sonst: [
    {sprich: 'gneis', text: 'Hm. Ein Gast. Ich bin Gneis. Ich rede nicht viel. Ich kämpfe lieber.'},
    {sprich: 'gneis', text: 'Meine Felswesen sind langsam. Aber sie geben niemals nach. Zeig mir, ob du das auch kannst.'},
    {waehle: [
      {text: 'Ich bin bereit!', dann: [
        {kampf: {art: 'arena', name: 'Arenaleiter Gneis', team: [{wesen: 29, lv: 30}, {wesen: 30, lv: 31}, {wesen: 31, lv: 32}], belohnung: 1200, hintergrund: 'fels', musik: 'arena'}},
        {orden: 5},
        {flagge: 'orden6'},
        {sprich: 'gneis', text: 'Hm. Gut. Der Felsorden gehört dir. Du hast nicht nachgegeben.'},
        {sprich: 'gneis', text: 'Der Orden der Stille hat sich im Ort breitgemacht. Sie haben eine alte Frau bedroht, die etwas über einen Kristall weiß.'},
        {denken: 'Das muss Oda sein!'},
        {held: 'erschrocken'},
        {fuehre: 'k6_boss'}
      ]},
      {text: 'Ich brauche noch etwas Zeit.', dann: [
        {sprich: 'gneis', text: 'Hm. Steine warten. Ich auch.'}
      ]}
    ]}
  ]}}
],

'k6_boss': [
  {wenn: {flagge: 'k6_boss_besiegt', dann: [
    {sprich: 'gneis', text: 'Die Grauen sind abgezogen, in den Schattenkamm. Nyx wird dich erwarten.'}
  ], sonst: [
    {effekt: 'schrei'},
    {text: 'Vor Omas Werkstatt stehen graue Gestalten. Oda tritt ihnen mit geradem Rücken entgegen.'},
    {sprich: 'ordnung', text: 'Frau Oda! Meister Veyr verlangt die Formel zurück. Sie gehört zu seinem Werk der Stille.'},
    {sprich: 'oda', text: 'Sie gehört zu unserem größten Fehler. Und ich werde sie nicht wieder aus den Händen geben.'},
    {sprich: 'oda', text: 'Ich habe meiner Familie nichts gesagt. Aber vor euch habe ich keine Angst mehr. Mein Kind steht neben mir.'},
    {denken: 'Oda. Sie stellt sich vor mich.'},
    {sprich: 'ordnung', text: 'Dann müssen wir wohl deutlicher werden.'},
    {kampf: {art: 'boss', name: 'Graue Botin', team: [{wesen: 35, lv: 31}, {wesen: 37, lv: 31}, {wesen: 31, lv: 32}], belohnung: 1400, hintergrund: 'fels', musik: 'boss'}},
    {sprich: 'ordnung', text: 'Wir ziehen uns zurück. Aber der Orden vergisst nicht.'},
    {sprich: 'oda', text: 'Danke, Kleines. Jetzt weiß die halbe Stadt, was ich getan habe. Und weißt du was? Das ist in Ordnung.'},
    {sprich: 'oda', text: 'Zieh in den Schattenkamm. Und nimm Mika mit, wenn sie dir über den Weg läuft. Sie braucht jemanden, der ihr zuhört.'},
    {denken: 'Der Schattenkamm. Das nächste Ziel.'},
    {flagge: 'k6_boss_besiegt'}
  ]}}
],

// =====================================================================
// KAPITEL 7 – Schattenkamm und Dunkelstatt (Schatten, Brücken + Nebel)
// =====================================================================
'k7_start': [
  {titel: 'Kapitel 7', unter: 'Zwei Schritte im Dunkeln', kapitel: 7},
  {text: 'Der Schattenkamm. Zwischen den Bäumen hängt ein dichter Nebel, und nur ein kleiner Kreis um dich herum ist sichtbar.'},
  {denken: 'Im Nebel sehe ich kaum die Hand vor Augen. Die Lichtbrücken helfen mir über die Abgründe.'},
  {text: 'Irgendwo im Dunkeln liegt Dunkelstatt. Von dort kommt ein kalter Wind.'},
  {flagge: 'k7_gestartet'}
],

'k7_trainer1': [
  {wenn: {flagge: 'k7_t1_besiegt', dann: [
    {sprich: 'rolf', text: 'Der Schalter für die Brücken liegt westlich. Tritt ihn, und die Lichtbrücken tragen dich.'}
  ], sonst: [
    {sprich: 'rolf', text: 'Wer da? Ach, ein Reisender. Ich bin Rolf, Nachtwächter. Im Dunkeln sehe ich mehr als du.'},
    {kampf: {art: 'trainer', name: 'Nachtwächter Rolf', team: [{wesen: 35, lv: 31}, {wesen: 37, lv: 32}], belohnung: 900, hintergrund: 'schatten', musik: 'kampf'}},
    {sprich: 'rolf', text: 'Gut gekämpft. Aber du solltest auf Mika achten. Sie ist vorhin an mir vorbeigestürmt, mit Tränen in den Augen.'},
    {flagge: 'k7_t1_besiegt'}
  ]}}
],

'k7_trainer2': [
  {wenn: {flagge: 'k7_t2_besiegt', dann: [
    {sprich: 'ela', text: 'Im Nebel zählt nicht, wie viel du siehst. Sondern wohin du gehst.'}
  ], sonst: [
    {sprich: 'ela', text: 'Ich laufe durch den Schattenkamm, seit ich denken kann. Der Nebel versteckt mich, aber er versteckt auch meine Auramon.'},
    {kampf: {art: 'trainer', name: 'Schattenläuferin Ela', team: [{wesen: 36, lv: 32}, {wesen: 31, lv: 33}], belohnung: 950, hintergrund: 'schatten', musik: 'kampf'}},
    {sprich: 'ela', text: 'Stark. In Dunkelstatt wartet Nyx auf dich.'},
    {flagge: 'k7_t2_besiegt'}
  ]}}
],

'k7_ankunft': [
  {wenn: {flagge: 'k7_angekommen', dann: [], sonst: [
    {text: 'Dunkelstatt: Häuser aus dunklem Holz, Laternen mit blassem Licht. Die Straßen sind leer, aber aus den Fenstern schauen viele Augen.'},
    {sprich: 'pim', text: 'Hier ist es gruselig. Aber die Leute haben mir Kakao gemacht. Mit Zimt!'},
    {sprich: 'pim', text: 'Mika ist hier! Sie war ganz wütend und hat gesagt, sie will niemanden mehr sehen.'},
    {denken: 'Mika... Was ist nur mit ihr los?'},
    {flagge: 'k7_angekommen'}
  ]}}
],

'pim_k7': [
  {sprich: 'pim', text: 'Wenn Freunde streiten, ist das schlimmer als ein Gewitter. Aber nach einem Gewitter kommt immer die Sonne.'},
  {sprich: 'pim', text: 'Nyx ist so still wie der ganze Ort. Aber sie hat mir zugehört. Richtig zugehört.'}
],

'arena7_nyx': [
  {wenn: {flagge: 'orden7', dann: [
    {sprich: 'nyx', text: 'Der Schattenorden gehört dir. In Dunkelstatt brennen die Laternen wieder etwas heller.'}
  ], sonst: [
    {wenn: {nichtFlagge: 'mika4_besiegt', dann: [
      {sprich: 'nyx', text: 'Du willst die Arena? Nicht bevor du mit deiner Freundin gesprochen hast. Sie wartet unten am Platz und traut sich nicht, dich zuerst anzusprechen.'},
      {denken: 'Mika wartet draußen. Ich sollte zuerst mit ihr reden.'}
    ], sonst: [
      {sprich: 'nyx', text: 'Ich bin Nyx. Die Dunkelheit hier fürchtet man nur, solange man nicht weiß, was in ihr wohnt.'},
      {sprich: 'nyx', text: 'Meine Schattenwesen sind scheu. Sie kommen nur zu Menschen, die ehrlich sind. Zeig mir, ob du ehrlich bist.'},
      {waehle: [
        {text: 'Ich bin bereit!', dann: [
          {kampf: {art: 'arena', name: 'Arenaleiterin Nyx', team: [{wesen: 35, lv: 34}, {wesen: 36, lv: 35}, {wesen: 37, lv: 36}], belohnung: 1500, hintergrund: 'schatten', musik: 'arena'}},
          {orden: 6},
          {flagge: 'orden7'},
          {sprich: 'nyx', text: '...Du hast nicht gezögert. Der Schattenorden gehört dir.'},
          {sprich: 'nyx', text: 'Der Orden der Stille versucht gerade, unsere Laternen zu löschen. Sie sagen, Dunkelheit sei ihre Schwester.'},
          {held: 'ruhe'},
          {fuehre: 'k7_boss'}
        ]},
        {text: 'Ich brauche noch etwas Zeit.', dann: [
          {sprich: 'nyx', text: 'Die Dunkelheit wartet. Ich bin auch noch da, wenn du mehr gesehen hast.'}
        ]}
      ]}
    ]}}
  ]}}
],

'k7_mika': [
  {wenn: {flagge: 'mika4_besiegt', dann: [
    {sprich: 'mika', text: 'Ich habe nachgedacht. Und ich bleibe hier, bis wir Veyr stoppen. Zusammen, okay?'}
  ], sonst: [
    {sprich: 'mika', text: 'Da bist du ja. Immer tauchst du auf, wenn ich gerade wütend bin.'},
    {sprich: 'mika', text: 'Sieben Orden? Ich habe sechs! Immer bist du einen Schritt vor mir. Immer! Sogar meine Schwester hat mich nie richtig angesehen.'},
    {denken: 'Das ist es also. Mika kämpft nicht gegen mich. Sie kämpft gegen ein Gefühl, das sie schon viel länger kennt.'},
    {sprich: 'mika', text: 'Sag nichts! Kämpf einfach mit mir. Wenn ich verliere, dann... weiß ich auch nicht.'},
    {waehle: [
      {text: 'Los geht es!', dann: [
        {kampf: {art: 'trainer', name: 'Mika', team: [{wesen: 'mikaStarter', lv: 35}, {wesen: 33, lv: 33}, {wesen: 16, lv: 34}], belohnung: 1500, hintergrund: 'schatten', musik: 'kampf'}},
        {sprich: 'mika', text: 'Schon wieder! Immer! Warum gewinnst du immer? Du hast doch alles: eine Tante, die an dich glaubt, Freunde, die dir folgen...'},
        {sprich: 'mika', text: 'Und ich? Ich bin nur die Kleine, die es nicht schafft. Ich bin nur die Zweite.'},
        {sprich: 'mika', text: 'Weißt du was? Ich habe genug. Such dir jemand anderen, der dir hinterherläuft!'},
        {text: 'Mika rennt in die Dunkelheit. Ihre Schritte verhallen zwischen den Häusern.'},
        {held: 'erschrocken'},
        {flagge: 'mika4_besiegt'},
        {denken: 'Ich hätte etwas sagen sollen. Aber was? Sie ist nicht nur wütend. Sie ist traurig.'}
      ]},
      {text: 'Ich will nicht gegen dich kämpfen.', dann: [
        {sprich: 'mika', text: 'Feigling! Genau wie alle anderen. Dann eben nicht!'}
      ]}
    ]}
  ]}}
],

'k7_boss': [
  {wenn: {flagge: 'k7_boss_besiegt', dann: [
    {sprich: 'nyx', text: 'Mika ist stark. Sie hat ihre Angst nicht versteckt. Das ist Mut.'}
  ], sonst: [
    {effekt: 'schrei'},
    {text: 'Auf dem Platz vor der Arena umzingeln graue Mäntel die Laternen. Sie wollen ihre Flammen ersticken.'},
    {sprich: 'ordnung', text: 'Löscht sie aus! Ein Ort ohne Licht ist ein Ort ohne Erinnerung. Dann braucht niemand mehr zu trauern.'},
    {sprich: 'nyx', text: 'Lasst die Laternen in Ruhe! Sie sind das Gedächtnis unserer Stadt.'},
    {denken: 'Allein schaffe ich es vielleicht nicht. Wo ist Mika, wenn man sie braucht?'},
    {text: 'Da! Aus der Seitengasse schießt ein Schatten heran und stellt sich neben dich. Es ist Mika.'},
    {sprich: 'mika', text: 'Ich bin immer noch wütend! Aber nicht auf dich. Auf die da! Wir regeln das später, ja?'},
    {denken: 'Mika... Sie ist zurückgekommen.'},
    {sprich: 'mika', text: 'Du nimmst die Linke, ich die Rechte. Und diesmal gewinnen wir beide!'},
    {kampf: {art: 'boss', name: 'Ordenskämpfer', team: [{wesen: 35, lv: 35}, {wesen: 36, lv: 35}, {wesen: 37, lv: 36}], belohnung: 1700, hintergrund: 'schatten', musik: 'boss'}},
    {sprich: 'ordnung', text: 'Unmöglich... Zwei Kinder und so viel Mut...'},
    {text: 'Die grauen Mäntel fliehen. Mika keucht, aber sie grinst.'},
    {sprich: 'mika', text: 'Puh. Gut gemacht, Partner. Also... Ich wollte sagen: Es tut mir leid. Wegen vorhin.'},
    {sprich: 'mika', text: 'Meine Schwester ist nicht mein Maßstab. Ich bin nicht die Zweite. Ich bin Mika. Und ich gehe meinen eigenen Weg.'},
    {waehle: [
      {text: 'Du bist eine großartige Rivalin.', dann: [
        {sprich: 'mika', text: 'Rivalin? Ja. Das klingt gut. Aber Freunde sind wir auch. Oder?'}
      ]},
      {text: 'Danke, dass du zurückgekommen bist.', dann: [
        {sprich: 'mika', text: 'Pah! Als ob ich dich allein gegen den ganzen Orden kämpfen lasse. Träum weiter!'}
      ]}
    ]},
    {sprich: 'nyx', text: 'Der Orden ist nach Himmelsstadt geflohen. Veyr selbst soll dort sein. Das letzte Tor wartet auf euch.'},
    {sprich: 'mika', text: 'Himmelsstadt also! Na los, wir haben noch eine Arena zu gewinnen. Und diesmal bis zum Schluss!'},
    {held: 'freude'},
    {flagge: 'k7_boss_besiegt'}
  ]}}
],

// =====================================================================
// KAPITEL 8 – Himmelsstufen und Himmelsstadt (Elektro, alles kombiniert)
// =====================================================================
'k8_start': [
  {titel: 'Kapitel 8', unter: 'Das Tor über den Wolken', kapitel: 8},
  {text: 'Die Himmelsstufen. Wolken ziehen unter dir vorbei, und die Luft riecht nach Regen und Sonne zugleich.'},
  {denken: 'Hier ist alles auf einmal: Schalter, Zeit, Brücken und Aura. Als hätte jemand alle Prüfungen übereinandergelegt.'},
  {text: 'Über dir schwebt Himmelsstadt auf einer Insel aus hellem Gestein. In ihrer Mitte ragt der Himmelsturm in den Himmel.'},
  {flagge: 'k8_gestartet'}
],

'k8_trainer1': [
  {wenn: {flagge: 'k8_t1_besiegt', dann: [
    {sprich: 'yara', text: 'Der Himmelsturm ruft. Ich höre es im Wind. Aber zuerst: Himmelsstadt!'}
  ], sonst: [
    {sprich: 'yara', text: 'Willkommen über den Wolken! Ich bin Yara, Lichtträgerin. Mein Team leuchtet dir den Weg.'},
    {kampf: {art: 'trainer', name: 'Lichtträgerin Yara', team: [{wesen: 38, lv: 35}, {wesen: 39, lv: 36}], belohnung: 1100, hintergrund: 'himmel', musik: 'kampf'}},
    {sprich: 'yara', text: 'Leuchtend gekämpft! Aurel wird dich erwarten.'},
    {flagge: 'k8_t1_besiegt'}
  ]}}
],

'k8_trainer2': [
  {wenn: {flagge: 'k8_t2_besiegt', dann: [
    {sprich: 'janos', text: 'Ein Tor, das nur mit acht Orden aufgeht? Ich habe es noch nie jemanden öffnen sehen. Viel Glück!'}
  ], sonst: [
    {sprich: 'janos', text: 'Ich reite auf den Wolken, so weit sie mich tragen. Heute reite ich auf einem Gewitter!'},
    {kampf: {art: 'trainer', name: 'Wolkenreiter Janos', team: [{wesen: 13, lv: 36}, {wesen: 34, lv: 37}], belohnung: 1150, hintergrund: 'himmel', musik: 'kampf'}},
    {sprich: 'janos', text: 'Ein kräftiger Blitzschlag! Du hast es in dir.'},
    {flagge: 'k8_t2_besiegt'}
  ]}}
],

'k8_ankunft': [
  {wenn: {flagge: 'k8_angekommen', dann: [], sonst: [
    {text: 'Himmelsstadt: weiße Türme, schwebende Gärten und ein Platz, auf dem sich die Bewohner um einen großen Kristallbrunnen versammeln.'},
    {sprich: 'pim', text: 'Wir sind so hoch über den Wolken! Man sieht von hier aus nicht mal mehr Lindenfurt.'},
    {sprich: 'pim', text: 'Alle sind aufgeregt. Aurel hat gesagt, heute wird die letzte Arena geöffnet. Und dann kommt der Turm.'},
    {denken: 'Acht Orden. Danach öffnet sich das Tor zum Himmelsturm.'},
    {flagge: 'k8_angekommen'}
  ]}}
],

'pim_k8': [
  {sprich: 'pim', text: 'Mika wartet auch schon. Sie hat geübt, nicht mehr so laut zu sein. Klappt nicht immer.'},
  {sprich: 'pim', text: 'Wenn das vorbei ist, feiern wir das Aurafest nach! Mit ganz viel Kuchen!'}
],

'arena8_aurel': [
  {wenn: {flagge: 'orden8', dann: [
    {sprich: 'aurel', text: 'Alle acht Orden. Das Tor steht dir offen. Geh hinauf – und komm zurück.'}
  ], sonst: [
    {sprich: 'aurel', text: 'Willkommen in meiner Arena, du letzter Herausforderer. Ich bin Aurel. Man sagt, meine Auramon sind schneller als ein Gedanke.'},
    {sprich: 'aurel', text: 'Sieben Orden trägst du bereits. Der achte ist unser aller letzter Funke Hoffnung. Zeig mir, was dich antreibt!'},
    {waehle: [
      {text: 'Ich bin bereit!', dann: [
        {kampf: {art: 'arena', name: 'Arenaleiter Aurel', team: [{wesen: 32, lv: 38}, {wesen: 33, lv: 39}, {wesen: 34, lv: 40}], belohnung: 1800, hintergrund: 'himmel', musik: 'arena'}},
        {orden: 7},
        {flagge: 'orden8'},
        {sprich: 'aurel', text: 'Funkelnd! Der Blitzorden gehört dir. Damit sind alle acht Orden beisammen.'},
        {sprich: 'aurel', text: 'Doch der Orden der Stille hat die Stadt umstellt. Sie wollen den Turm öffnen, bevor du es tust.'},
        {held: 'erschrocken'},
        {fuehre: 'k8_boss'}
      ]},
      {text: 'Ich brauche noch etwas Zeit.', dann: [
        {sprich: 'aurel', text: 'Der Himmel wartet. Er ist geduldig – ich auch.'}
      ]}
    ]}
  ]}}
],

'mika5': [
  {wenn: {flagge: 'mika5_besiegt', dann: [
    {sprich: 'mika', text: 'Egal, wer gewinnt: Wir gehen zusammen zum Turm. Als Freundin und Rivalin. Ich freue mich auf das nächste Mal!'}
  ], sonst: [
    {sprich: 'mika', text: 'Da bist du ja, du kleiner Orden-Sammler. Acht Stück? Nicht schlecht. Ich habe sieben.'},
    {sprich: 'mika', text: 'Ein letzter Kampf, bevor wir zum Turm gehen. Nicht um zu gewinnen. Nur um zu sehen, wie weit wir gekommen sind.'},
    {denken: 'Mika lächelt. Nicht dieses laute, prahlende Lächeln. Ein echtes.'},
    {waehle: [
      {text: 'Los geht es!', dann: [
        {kampf: {art: 'trainer', name: 'Mika', team: [{wesen: 'mikaStarter', lv: 43}, {wesen: 16, lv: 41}, {wesen: 18, lv: 42}, {wesen: 34, lv: 41}], belohnung: 2000, hintergrund: 'himmel', musik: 'kampf'}},
        {sprich: 'mika', text: 'Haha! Gut gekämpft! Weißt du was? Ich bin nicht mehr neidisch. Diesmal nicht. Ich glaube, das ist Wachstum oder so.'},
        {sprich: 'mika', text: 'Jetzt holen wir uns den Turm. Aber der letzte Schlag gehört mir, abgemacht?'},
        {flagge: 'mika5_besiegt'},
        {held: 'freude'}
      ]},
      {text: 'Später.', dann: [
        {sprich: 'mika', text: 'Fein. Ich warte oben. Aber nicht zu lange!'}
      ]}
    ]}
  ]}}
],

'k8_boss': [
  {wenn: {flagge: 'k8_boss_besiegt', dann: [
    {sprich: 'aurel', text: 'Veyr wartet im Himmelsturm. Alle acht Orden öffnen das Tor. Geh hinauf!'}
  ], sonst: [
    {effekt: 'schrei'},
    {text: 'Graue Mäntel strömen auf den Platz. An ihrer Spitze steht Jule – doch ihr Blick ist nicht mehr ruhig.'},
    {sprich: 'jule', text: 'Meister Veyr will das Tor mit Gewalt. Aber ich habe gesehen, was in Frostpass passiert ist. Das ist nicht Gnade. Das ist Diebstahl.'},
    {sprich: 'jule', text: 'Ich hab es satt, für einen Traum zu kämpfen, der Menschen ihre Erinnerungen nimmt.'},
    {sprich: 'ordnung', text: 'Verrat! Kapitänin Jule, du vergisst deinen Eid!'},
    {sprich: 'jule', text: 'Nein. Ich erinnere mich zum ersten Mal wieder. Das ist der Unterschied. Ich stehe auf deiner Seite.'},
    {sprich: 'mika', text: 'Na endlich! Ich schon!'},
    {denken: 'Jule kämpft jetzt für uns. Und Mika steht an meiner Seite.'},
    {kampf: {art: 'boss', name: 'Grauer Bote', team: [{wesen: 35, lv: 39}, {wesen: 36, lv: 39}, {wesen: 37, lv: 40}], belohnung: 2200, hintergrund: 'himmel', musik: 'boss'}},
    {text: 'Die Grauen weichen zurück. Dann teilt sich die Menge, und eine ruhige Stimme lässt alles verstummen.'},
    {sprich: 'veyr', text: 'Ich habe genug gesehen. Genug gestritten. Genug geraubt.'},
    {sprich: 'veyr', text: 'Komm in den Himmelsturm, Kind mit den acht Orden. Bring deine Splitter. Und deine Antwort.'},
    {text: 'Veyr wendet sich um. Die kleine Lichtkugel an seiner Seite flackert schwach, als würde sie dich grüßen wollen.'},
    {sprich: 'jule', text: 'Das Tor zum Turm ist offen. Ich halte die Stellung hier unten. Geh!'},
    {sprich: 'aurel', text: 'Alle acht Orden sind bei dir. Der Himmelsturm erwartet dich.'},
    {denken: 'Jetzt gibt es kein Zurück mehr.'},
    {flagge: 'k8_boss_besiegt'}
  ]}}
],

// =====================================================================
// HIMMELSTURM – Finale und zwei Enden
// =====================================================================
'turm_start': [
  {wenn: {flagge: 'turm_betreten', dann: [
    {text: 'Der Himmelsturm ragt über dir auf. Oben wartet Veyr.'}
  ], sonst: [
    {text: 'Das Tor schließt sich hinter dir. Die acht Orden an deiner Tasche leuchten im Takt mit den Stufen.'},
    {notiz: 'Der Himmelsturm ist offen. Veyr wartet oben.'},
    {denken: 'Die Prüfungen im Turm sind wie die Rätsel der ganzen Reise. Nur dass jetzt alles zusammenkommt.'},
    {text: 'Von unten ruft jemand deinen Namen. Deine Freunde sind dir gefolgt.'},
    {flagge: 'turm_betreten'}
  ]}}
],

'turm_mika': [
  {sprich: 'mika', text: 'Ich bleibe hier. Falls du einen Rückzug brauchst, ich bin die Rückzugsdecke.'},
  {sprich: 'mika', text: 'Und falls du gewinnst: Ich will vorher eine Revanche. Abgemacht?'}
],

'turm_jule': [
  {sprich: 'jule', text: 'Veyr war kein Ungeheuer. Er war ein Freund, der zu lange allein war. Vielleicht hilft ihm deine Antwort.'},
  {sprich: 'jule', text: 'Ich passe auf die Treppe auf. Niemand stört euch.'}
],

'turm_oda': [
  {sprich: 'oda', text: 'Ich kann nicht mit hinauf. Das ist dein Weg. Aber ich stehe hier unten und warte auf dich.'},
  {sprich: 'oda', text: 'Egal, wie es ausgeht: Du warst nie wie Veyr. Du hast gefragt, statt zu schweigen. Das ist der Unterschied.'}
],

'finale_veyr': [
  {wenn: {flagge: 'finale_besiegt', dann: [
    {text: 'Die Plattform ist still. Der Wind trägt leise Stimmen von unten herauf.'}
  ], sonst: [
    {text: 'Auf der obersten Plattform steht Veyr. Über ihm schweben acht Kristallsplitter, blass und müde.'},
    {sprich: 'veyr', text: 'Schön, dass du gekommen bist. Weißt du, warum ich hier oben auf dich gewartet habe?'},
    {sprich: 'veyr', text: 'Weil du der Einzige bist, der mich vielleicht versteht. Du hast die Arenen gesehen. Die Menschen. Ihre kleinen Freuden und großen Narben.'},
    {sprich: 'veyr', text: 'Ich will beides nicht wegnehmen. Ich will nur, dass niemand mehr so fühlen muss wie ich in dem Moment, als Lume erlosch.'},
    {denken: 'Er meint es ernst. Und er irrt sich trotzdem.'},
    {sprich: 'veyr', text: 'Also lass uns die letzte Frage stellen. Wenn du gewinnst, darfst du die Kristalle entzünden. Wenn ich gewinne, verschenke ich allen die Stille.'},
    {sprich: 'veyr', text: 'Es ist kein Hass. Es ist ein Angebot.'},
    {held: 'ruhe'},
    {kampf: {art: 'boss', name: 'Veyr', team: [{wesen: 35, lv: 45}, {wesen: 36, lv: 45}, {wesen: 37, lv: 46}, {wesen: 31, lv: 46}, {wesen: 40, lv: 48}], belohnung: 3000, hintergrund: 'himmel', musik: 'boss'}},
    {flagge: 'finale_besiegt'},
    {sprich: 'veyr', text: '...So ist das also. Die Splitter gehorchen mir nicht mehr. Vielleicht wollen sie auch nicht.'},
    {text: 'Die acht Splitter sinken langsam zu Boden. Die kleine Lichtkugel an Veyrs Seite wird noch blasser.'},
    {wenn: {flagge: 'lumeAlle', dann: [
      {denken: 'Jetzt oder nie. Ich habe drei Erinnerungen an Lume gesammelt.'},
      {held: 'freude'},
      {text: 'Der Held tritt vor und hält Veyr die drei Erinnerungen hin: die alte Leuchtturmwärterin, den Chronisten, die Steinmetzwitwe.'},
      {sprich: 'veyr', text: 'Das... ist Lume. Wie es sich in meiner Kapuze versteckt hat. Wie es gelacht hat, als ich gelacht habe.'},
      {sprich: 'veyr', text: 'Ich habe die Welt still machen wollen. Und dabei hätte ich beinahe vergessen, wie es sich anfühlt, wenn jemand für mich leuchtet.'},
      {sprich: 'veyr', text: 'Oda. Sie hat mir nie die Schuld gegeben. Ich habe es ihr nie erlaubt. Dabei hat sie genauso gelitten wie ich.'},
      {wenn: {flagge: 'lied_komplett', dann: [
        {denken: 'Jetzt oder nie. Ich stimme das Lied der Kristalle an.'},
        {text: 'Der Held singt die vier Strophen. Mika fällt ein, dann Oda, dann Jule. Schließlich summt Veyr die Melodie mit, leise und ganz sicher.'},
        {sprich: 'veyr', text: 'Dieses Lied... Lume hat es mir früher vorgesummt. Ich hatte den letzten Ton vergessen.'},
        {text: 'Die kleine Lichtkugel an Veyrs Seite leuchtet auf, warm wie ein Fenster in der Nacht.'}
      ]}},
      {text: 'Veyr streckt die Hand aus. Die acht Splitter erwachen, einer nach dem anderen, und kreisen wie Glühwürmchen um ihn und den Helden.'},
      {sprich: 'veyr', text: 'Lass uns die Kristalle entzünden. Gemeinsam. So wie früher – nur diesmal mit allen.'},
      {effekt: 'blitz'},
      {text: 'Ein Lichtstrahl fährt in den Nachthimmel. Über Lindenfurt, Sonnenwacht, Windau, Möwenhafen, Frostpass, Glutstatt, Steinfurt und Dunkelstatt leuchten die Kristalle wieder.'},
      {sprich: 'mika', text: 'Habt ihr etwa ohne mich angefangen?! Ich bin die Treppe hochgerannt wie noch nie!'},
      {sprich: 'oda', text: 'Na endlich. Ich bin zu alt für so viele Stufen.'},
      {sprich: 'veyr', text: 'Ich kehre nach Frostpass zurück. Jorin braucht Unterstützung in der Arena. Und ich habe viel nachzuholen.'},
      {sprich: 'jule', text: 'Ich bringe den Orden zurück auf den rechten Weg. Diesmal helfe ich dort, wo wirklich Hilfe gebraucht wird.'},
      {sprich: 'pim', text: 'Ihr habt es geschafft! Ich wusste es! Baut ihr jetzt ein neues Aurafest? Mit Kuchen?'},
      {sprich: 'veyr', text: 'Das Aurafest. Ja. Ich glaube, ich erinnere mich wieder, wie man feiert.'},
      {denken: 'Die Kristalle leuchten. Und zum ersten Mal seit Langem haben wir alle keine Angst vor dem Morgen.'},
      {abspann: 'gut'}
    ], sonst: [
      {text: 'Veyr blickt auf die kleine, flackernde Lichtkugel. Er greift an seinen Kragen, als suche er etwas.'},
      {denken: 'Ich könnte ihm etwas sagen. Aber mir fehlen noch Erinnerungen an Lume. Ich weiß nicht genug.'},
      {sprich: 'veyr', text: 'Du hast gewonnen. Nimm die Splitter. Entzünde die Kristalle – wenn du glaubst, dass die Welt den Schmerz erträgt.'},
      {sprich: 'veyr', text: 'Vielleicht warst du der Erste, der mich zum Nachdenken gebracht hat. Leb wohl.'},
      {text: 'Veyr steigt allein die Treppe hinab. Die kleine Lichtkugel folgt ihm, noch kleiner als zuvor.'},
      {effekt: 'blitz'},
      {text: 'Der Held legt die acht Splitter in die Halterung. Ein Lichtstrahl schießt in den Himmel, und überall in Auraland erwachen die Kristalle.'},
      {sprich: 'mika', text: 'Du hast es geschafft! ... Wo ist Veyr?'},
      {sprich: 'oda', text: 'Allein gegangen. Das passt zu ihm. Aber vielleicht kommt er zurück, wenn er bereit dazu ist.'},
      {sprich: 'jule', text: 'Ich bringe meine Leute zurück und baue den Orden der Stille zu etwas Besserem um. Das verspreche ich.'},
      {sprich: 'pim', text: 'Die Kristalle leuchten wieder! Alle acht! Ich sehe es bis nach Lindenfurt!'},
      {denken: 'Lume fehlt ihm. Vielleicht finde ich noch mehr von seinen Erinnerungen. Bis dahin leuchten die Kristalle – und das ist ein Anfang.'},
      {abspann: 'normal'}
    ]}}
  ]}}
],

// =====================================================================
// STORY-AUSBAU – neue Stimmen in den Städten
// =====================================================================

'story_lieke': [
  {sprich: 'lieke', text: 'Ich bin Lieke. Kräuter heilen hier fast alles – nur Heimweh braucht ein bisschen länger.'},
  {sprich: 'lieke', text: 'Die Auramon in den Wiesen kennen jede Pflanze beim Namen. Ein Auradex hält fest, was du über sie lernst.'},
  {wenn: {flagge: 'tafel1', dann: [
    {sprich: 'lieke', text: 'Du warst bei der alten Tafel im Blütenhain? Ihr Text über die Erinnerung hat mich schon als Kind getröstet.'}
  ], sonst: [
    {sprich: 'lieke', text: 'Im hohen Gras des Blütenhains soll eine alte Aura-Tafel versteckt sein. Schau dich abseits der Wege um!'}
  ]}}
],

'story_finn': [
  {sprich: 'finn', text: 'Hast du die graue Feder gesehen? Mika trägt sie immer bei sich.'},
  {sprich: 'finn', text: 'Früher war Veyr der Arena-Leiter im Frostpass. Mein Vater sagt, er hat damals viel gelacht.'},
  {wenn: {flagge: 'k1_boss_besiegt', dann: [
    {sprich: 'finn', text: 'Du hast Flora besiegt? Stark! Dann kannst du bestimmt auch die Geheimnisse von Auraland entdecken.'}
  ], sonst: [
    {sprich: 'finn', text: 'Flora ist stark. Aber du schaffst das sicher!'}
  ]}}
],

'story_ria': [
  {sprich: 'ria', text: 'Der Wind dreht heute schnell. Die Auramon hier spüren das, lange bevor ein Sturm aufzieht.'},
  {sprich: 'ria', text: 'Auf der Kristallküste weht er am kräftigsten. Manche sagen, er trägt alte Stimmen mit sich.'},
  {sprich: 'ria', text: 'Wer mutig ist, schaut oben an der Nordwestklippe nach. Dort wartet ein Stück Geschichte.'},
  {wenn: {flagge: 'tafel2', dann: [
    {sprich: 'ria', text: 'Du hast die Tafel des Mutes gefunden? Dann weißt du jetzt, warum der Wind dich nicht umwirft.'}
  ], sonst: [
    {sprich: 'ria', text: 'An der Nordwestklippe, hinter den Felsen, soll eine Tafel stehen.'}
  ]}}
],

'story_bruno': [
  {sprich: 'bruno', text: 'Die See vergisst nichts. Sie behält jede Geschichte und gibt sie als Schaum wieder zurück.'},
  {sprich: 'bruno', text: 'Meine Auramon schwimmen mit mir hinaus, wenn der Nebel dick ist. Ohne sie wäre ich längst verloren.'},
  {wenn: {flagge: 'tafel2', dann: [
    {sprich: 'bruno', text: 'Eine Tafel hast du gefunden, sagt man. Die See wird langsam neugierig auf dich.'}
  ], sonst: [
    {sprich: 'bruno', text: 'Drei Wächter sollen einst über Auraland gewacht haben: ein Löwe aus Licht, ein Geist aus Eis und ein Vogel aus Sturm.'}
  ]}},
  {sprich: 'bruno', text: 'Ich habe sie nie gesehen. Aber wer die Tafeln kennt, findet vielleicht ihren Weg.'}
],

'story_torben': [
  {sprich: 'torben', text: 'Ich bewache den Frostpass, seit Veyr ihn verlassen hat. Die Kälte macht mir nichts aus.'},
  {sprich: 'torben', text: 'Veyr war nicht immer so still. Als Lume noch leuchtete, hat er mit den Kindern im Schnee gespielt.'},
  {wenn: {flagge: 'lume1', dann: [
    {sprich: 'torben', text: 'Du kennst die alte Leuchtturmwärterin? Sie hat Lume geliebt wie ein eigenes Kind.'}
  ], sonst: [
    {sprich: 'torben', text: 'In Möwenhafen lebt eine alte Leuchtturmwärterin. Sie kann von Lume erzählen.'}
  ]}},
  {sprich: 'torben', text: 'Wenn du mehr über Lume erfahren willst, höre den alten Geschichten zu. Sie sind überall in Auraland versteckt.'}
],

'story_oskar': [
  {sprich: 'oskar', text: 'Eine gute Klinge braucht Geduld. Ein gutes Auramon braucht Vertrauen. Beides schmiedet man nicht an einem Tag.'},
  {sprich: 'oskar', text: 'Der Orden der Stille hat hier früher viele Klingen gekauft. Ich habe nie gefragt, wofür.'},
  {wenn: {flagge: 'k5_boss_besiegt', dann: [
    {sprich: 'oskar', text: 'Seit Bri den Orden verjagt hat, brennt das Feuer in meiner Schmiede wieder heller.'}
  ], sonst: [
    {sprich: 'oskar', text: 'Bri hat ein hitziges Gemüt, aber ein gutes Herz. Zeig ihr, was du kannst.'}
  ]}},
  {sprich: 'oskar', text: 'Im Südosten der Glutkluft, wo die Felsen am heißesten sind, liegt etwas Altes im Schatten. Sieh dich vor.'}
],

'story_mira': [
  {sprich: 'mira', text: 'Jeder Stein hier erzählt eine Geschichte. Man muss nur genau genug hinsehen.'},
  {sprich: 'mira', text: 'Die Aura-Tafeln, von denen die Chronistin spricht, sind aus demselben Gestein wie die Mauern von Steinfurt.'},
  {wenn: {flagge: 'tafel4', dann: [
    {sprich: 'mira', text: 'Die Tafel der Stille ist gefunden? Dann fehlt nicht mehr viel, um Alvas Chronik zu vervollständigen.'}
  ], sonst: [
    {sprich: 'mira', text: 'Im Schattenkamm, tief im Nebel, soll eine dunkle Tafel stehen. Meine Werkzeuge zeigen dort eine seltsame Aura.'}
  ]}}
],

'story_ela': [
  {sprich: 'ela', text: 'Im Schattenkamm siehst du nur, was der Nebel dir zeigt. Meine Auramon finden trotzdem jeden Pfad.'},
  {sprich: 'ela', text: 'Ich war früher beim Orden der Stille. Jule hat mir gezeigt, dass man auch ohne Schweigen stark sein kann.'},
  {wenn: {flagge: 'tafel4', dann: [
    {sprich: 'ela', text: 'Du hast die Tafel der Stille gefunden? Dann hast du den Nebel besser verstanden als die meisten hier.'}
  ], sonst: [
    {sprich: 'ela', text: 'Tief im Schattenkamm, fast am Rand der Karte, liegt ein Ort, der nicht dorthin gehört. Ein Schrein aus Dunkelheit.'}
  ]}},
  {sprich: 'ela', text: 'Wenn du alle vier Tafeln hast, sprich in Himmelsstadt mit Chronistin Alva. Sie weiß, was dann zu tun ist.'}
],

'chronik_alva': [
  {wenn: {flagge: 'lied4', dann: [
    {wenn: {flagge: 'lied_komplett', dann: [
      {sprich: 'alva', text: 'Das Lied der Kristalle! Ich habe es seit meiner Kindheit nicht mehr gehört. Die Strophen aus Sonnenwacht, Windau, Möwenhafen und Frostpass passen genau zusammen.'}
    ], sonst: [
      {sprich: 'alva', text: 'Vier Strophen! Ich kenne den letzten Ton: „Und wenn die Nacht auch noch so schwer, ein kleiner Funke leuchtet her.“'},
      {text: 'Alva singt leise. Nach und nach stimmen die Menschen auf dem Platz ein, und das Lied trägt über die Dächer von Himmelsstadt.'},
      {flagge: 'lied_komplett'},
      {geld: 300},
      {geben: {gegenstand: 'Guter Trank', anzahl: 1}},
      {notiz: 'Das Lied der Kristalle ist vollständig: Morgen, Wind, Welle und Schnee. Alva sagt, die Melodie öffnet in dunklen Stunden die Herzen.'},
      {sprich: 'alva', text: 'Trag das Lied zu Veyr, wenn du ihn triffst. Vielleicht hört er zum ersten Mal wieder zu.'}
    ]}}
  ]}},
  {sprich: 'alva', text: 'Willkommen, Reisender. Ich bin Alva und schreibe die Chronik von Auraland auf.'},
  {sprich: 'alva', text: 'Vor langer Zeit legten vier Gelehrte vier Aura-Tafeln an. Jede erzählt ein Stück unserer Geschichte.'},
  {wenn: {alle: [{flagge: 'tafel1'}, {flagge: 'tafel2'}, {flagge: 'tafel3'}, {flagge: 'tafel4'}], dann: [
    {sprich: 'alva', text: 'Du hast alle vier Tafeln gefunden! Erinnerung, Mut, Wärme und Stille sind wieder vereint.'},
    {flagge: 'chronik_komplett'},
    {sprich: 'alva', text: 'Dann gebührt dir das Chronik-Siegel. Die drei Wächter werden dich anhören.'},
    {geben: {gegenstand: 'Belebung', anzahl: 2}},
    {notiz: 'Alva hat mir das Chronik-Siegel gegeben. Die drei Wächter Solarix, Nocturnis und Zephyron warten an geheimen Orten.'},
    {sprich: 'alva', text: 'Solarix ruht im Windhügel, Nocturnis im Schattenkamm, Zephyron auf den Himmelsstufen. Sei vorbereitet.'}
  ], sonst: [
    {sprich: 'alva', text: 'Vier Tafeln gibt es. Hinweise findest du bei den Menschen, die aufmerksam zuhören.'},
    {sprich: 'alva', text: 'Lieke in Lindenfurt, Ria in Windau, Oskar in Glutstatt und Mira in Steinfurt kennen die alten Geschichten.'}
  ]}},
  {sprich: 'alva', text: 'Ein Auradex, der alle 400 Auramon verzeichnet, wäre mein größter Traum. Vielleicht erfüllst du ihn.'}
],

// =====================================================================
// GEHEIMNISSE – vier Aura-Tafeln und die drei Wächter
// =====================================================================

'tafel_erinnerung': [
  {text: 'Zwischen den Wurzeln im Nordosten des Blütenhains steht eine verwitterte Steinplatte. Moos bedeckt alte Schriftzeichen.'},
  {text: '„Am Anfang war die Erinnerung. Wer sie teilt, verliert sie nicht.“'},
  {flagge: 'tafel1'},
  {geben: {gegenstand: 'Guter Trank', anzahl: 1}},
  {notiz: 'Aura-Tafel 1 (Blütenhain): Am Anfang war die Erinnerung. Wer sie teilt, verliert sie nicht.'},
  {text: 'Unter der Platte liegt ein versiegelter Trank. Du nimmst ihn an dich.'}
],

'tafel_mut': [
  {text: 'Hinter einem Felsvorsprung an der Nordwestklippe pfeift der Wind. Eine Tafel steht im Gischt.'},
  {text: '„Der Mut wächst nicht aus Stärke. Er wächst aus dem, wofür du kämpfst.“'},
  {flagge: 'tafel2'},
  {geben: {gegenstand: 'Fangkristall', anzahl: 5}},
  {notiz: 'Aura-Tafel 2 (Kristallküste): Der Mut wächst nicht aus Stärke. Er wächst aus dem, wofür du kämpfst.'}
],

'tafel_waerme': [
  {text: 'Im Südosten der Glutkluft glimmt eine alte Tafel in einer Felsspalte. Ihre Schrift fühlt sich warm an.'},
  {text: '„Wärme ist keine Flamme. Wärme ist eine Hand, die dich hält, wenn du frierst.“'},
  {flagge: 'tafel3'},
  {geben: {gegenstand: 'Guter Trank', anzahl: 2}},
  {notiz: 'Aura-Tafel 3 (Glutkluft): Wärme ist keine Flamme. Wärme ist eine Hand, die dich hält, wenn du frierst.'}
],

'tafel_stille': [
  {text: 'Tief im Schattenkamm, wo der Nebel am dichtesten ist, steht eine dunkle Tafel.'},
  {text: '„Stille ist kein Schweigen. Stille ist der Raum, in dem du dich selbst hören kannst.“'},
  {flagge: 'tafel4'},
  {geben: {gegenstand: 'Belebung', anzahl: 1}},
  {notiz: 'Aura-Tafel 4 (Schattenkamm): Stille ist kein Schweigen. Stille ist der Raum, in dem du dich selbst hören kannst.'}
],

'geheim_solarix': [
  {text: 'Auf einer verborgenen Lichtung im Windhügel steht ein Sonnenschrein. Warmes Licht flutet aus ihm heraus.'},
  {text: 'Aus den Strahlen tritt ein goldener Löwe. Seine Mähne flammt wie die Morgensonne.'},
  {text: 'Solarix, der Wächter des Lichts, stellt sich dir entgegen!'},
  {kampf: {art: 'wild', wesen: 398, lv: 48, hintergrund: 'himmel'}},
  {wenn: {gefangen: 398, dann: [
    {flagge: 'waechter_solarix'},
    {text: 'Solarix senkt den Kopf. Sein Glanz bleibt in deinen Händen zurück.'},
    {notiz: 'Solarix, der Wächter des Lichts, ist erwacht.'}
  ], sonst: [
    {text: 'Solarix löst sich in gleißendes Licht auf. Der Schrein bleibt warm – vielleicht kehrt der Wächter zurück, wenn du ihn wirklich suchst.'}
  ]}}
],

'geheim_nocturnis': [
  {text: 'Ganz am Rand des Schattenkamms öffnet sich der Nebel. Ein Schrein aus dunklem Eis liegt vor dir.'},
  {text: 'Ein großer Geist mit Kristallhörnern schwebt daraus hervor. Sein Atem ist eisig und doch sanft.'},
  {text: 'Nocturnis, der Wächter der Nacht, mustert dich schweigend.'},
  {kampf: {art: 'wild', wesen: 399, lv: 50, hintergrund: 'schatten'}},
  {wenn: {gefangen: 399, dann: [
    {flagge: 'waechter_nocturnis'},
    {text: 'Nocturnis neigt sich leicht. Für einen Moment leuchten die Kristalle an seinem Kopf wie Sterne.'},
    {notiz: 'Nocturnis, der Wächter der Nacht, ist erwacht.'}
  ], sonst: [
    {text: 'Nocturnis verblasst im Nebel. Der Schrein bleibt zurück – und mit ihm die Hoffnung auf eine zweite Begegnung.'}
  ]}}
],

'geheim_zephyron': [
  {text: 'In der nordöstlichen Ecke der Himmelsstufen schwebt ein Altar aus hellem Gestein. Der Wind steht hier still.'},
  {text: 'Mit einem Donnerschlag landet ein stolzer Vogel vor dir. Gelbe Funken tanzen um seine Federn.'},
  {text: 'Zephyron, der Wächter des Sturms, breitet die Schwingen aus!'},
  {kampf: {art: 'wild', wesen: 400, lv: 52, hintergrund: 'himmel'}},
  {wenn: {gefangen: 400, dann: [
    {flagge: 'waechter_zephyron'},
    {text: 'Zephyron stößt einen klaren Ruf aus. Der Wind setzt wieder ein und trägt seinen Namen bis nach Himmelsstadt.'},
    {notiz: 'Zephyron, der Wächter des Sturms, ist erwacht.'}
  ], sonst: [
    {text: 'Zephyron steigt in die Wolken empor. Der Altar bleibt still – ein Zeichen, dass du es erneut versuchen darfst.'}
  ]}}
],

// =====================================================================
// STORY-AUSBAU 2 – Das Lied der Kristalle
// =====================================================================

'lied_lyra': [
  {wenn: {flagge: 'lied1', dann: [
    {wenn: {flagge: 'lied_komplett', dann: [
      {sprich: 'lyra', text: 'Ich habe gehört, wie du das Lied in Himmelsstadt gesungen hast. Die Kristalle klingen seitdem ein bisschen heller.'},
      {sprich: 'lyra', text: 'Danke, dass du die Strophen zu den Menschen getragen hast. Ein Lied lebt nur, wenn man es teilt.'}
    ], sonst: [
      {wenn: {alle: [{flagge: 'lied2'}, {flagge: 'lied3'}, {flagge: 'lied4'}], dann: [
        {sprich: 'lyra', text: 'Du hast alle vier Strophen beisammen! Bring sie Chronistin Alva in Himmelsstadt. Sie kennt den letzten Ton und kann das Lied vollenden.'}
      ], sonst: [
        {sprich: 'lyra', text: 'Frag Glockenwächter Timo in Windau, Netzflechterin Mare in Möwenhafen und Bergsteigerin Frida in Frostpass nach den anderen Strophen.'}
      ]}}
    ]}}
  ], sonst: [
    {sprich: 'lyra', text: 'Hallo! Ich bin Lyra und sammle das alte Lied der Kristalle. Vier Strophen hat es, und jede lebt in einer anderen Stadt.'},
    {sprich: 'lyra', text: 'Die erste kenne ich: „Wo der Morgen über Lindenfurt wacht, hat ein Funke uns die Augen aufgemacht.“'},
    {wenn: {flagge: 'starter_gewaehlt', dann: [
      {sprich: 'lyra', text: 'Timo in Windau, Mare in Möwenhafen und Frida in Frostpass kennen die anderen. Bring sie zusammen, dann singen wir sie Alva in Himmelsstadt.'},
      {flagge: 'lied1'},
      {notiz: 'Lied der Kristalle: Strophe 1 von Sängerin Lyra in Sonnenwacht. Timo in Windau, Mare in Möwenhafen und Frida in Frostpass kennen die anderen Strophen.'}
    ], sonst: [
      {sprich: 'lyra', text: 'Komm wieder, wenn du dein erstes Auramon hast. Dann zeige ich dir den Weg zu den anderen Sängern.'}
    ]}}
  ]}}
],

'lied_timo': [
  {wenn: {flagge: 'lied2', dann: [
    {wenn: {flagge: 'lied_komplett', dann: [
      {sprich: 'timo', text: 'Ich habe das Lied bis nach Windau gehört. Die Glocken läuten heute ein bisschen heller.'}
    ], sonst: [
      {sprich: 'timo', text: 'Die Glocken von Windau läuten, wenn du oben bist. Vergiss Netzflechterin Mare in Möwenhafen nicht.'}
    ]}}
  ], sonst: [
    {wenn: {flagge: 'lied1', dann: [
      {sprich: 'timo', text: 'Lyra schickt dich? Dann lausche der zweiten Strophe: „Wo der Wind die Segel über Windau hebt, hat ein zweiter Funke uns nach vorn gewebt.“'},
      {flagge: 'lied2'},
      {notiz: 'Lied der Kristalle: Strophe 2 von Glockenwächter Timo in Windau.'},
      {sprich: 'timo', text: 'Die dritte Strophe kennt Netzflechterin Mare in Möwenhafen. Sie strickt ihre Netze immer im Takt der Wellen.'}
    ], sonst: [
      {sprich: 'timo', text: 'Ein Lied? Ich kenne nur Glocken. Frag Sängerin Lyra in Sonnenwacht, sie sammelt die Strophen.'}
    ]}}
  ]}}
],

'lied_mare': [
  {wenn: {flagge: 'lied3', dann: [
    {wenn: {flagge: 'lied_komplett', dann: [
      {sprich: 'mare', text: 'Das Lied liegt jetzt in der Luft wie Salz nach einem Sturm. Schön, dass du es nicht für dich behalten hast.'}
    ], sonst: [
      {sprich: 'mare', text: 'Die vierte Strophe wartet in Frostpass bei Bergsteigerin Frida. Sie kennt den Schnee und seine Lieder.'}
    ]}}
  ], sonst: [
    {wenn: {flagge: 'lied2', dann: [
      {sprich: 'mare', text: 'Timo hat dir die zweite Strophe gegeben? Dann nimm die dritte mit: „Wo die Welle über Möwenhafen schäumt, hat ein dritter Funke uns den Weg geräumt.“'},
      {flagge: 'lied3'},
      {notiz: 'Lied der Kristalle: Strophe 3 von Netzflechterin Mare in Möwenhafen.'},
      {sprich: 'mare', text: 'Frag Bergsteigerin Frida in Frostpass nach der vierten Strophe. Und grüß sie von mir.'}
    ], sonst: [
      {sprich: 'mare', text: 'Ich flicke Netze und summe beim Arbeiten. Aber das alte Lied der Kristalle kennt Sängerin Lyra in Sonnenwacht besser als ich.'}
    ]}}
  ]}}
],

'lied_frida': [
  {wenn: {flagge: 'lied4', dann: [
    {wenn: {flagge: 'lied_komplett', dann: [
      {sprich: 'frida', text: 'Der Schnee trägt den Refrain bis in die Berge. Selbst die Auramon im Frostpass summen mit.'}
    ], sonst: [
      {sprich: 'frida', text: 'Bring die vier Strophen zu Chronistin Alva nach Himmelsstadt. Sie kennt den letzten Ton.'}
    ]}}
  ], sonst: [
    {wenn: {flagge: 'lied3', dann: [
      {sprich: 'frida', text: 'Mare schickt dich? Dann lausche der vierten Strophe: „Wo der Schnee auf Frostpass leise fällt, hat ein vierter Funke uns zusammenhält.“'},
      {flagge: 'lied4'},
      {notiz: 'Lied der Kristalle: Strophe 4 von Bergsteigerin Frida in Frostpass. Alva in Himmelsstadt kennt den letzten Ton.'},
      {sprich: 'frida', text: 'Jetzt fehlt nur noch Alva in Himmelsstadt. Sie kennt den letzten Ton. Geh und sing es ihr vor!'}
    ], sonst: [
      {sprich: 'frida', text: 'Über dem Schnee hört man jedes Lied doppelt. Die erste Strophe kennt Sängerin Lyra in Sonnenwacht.'}
    ]}}
  ]}}
]
};
