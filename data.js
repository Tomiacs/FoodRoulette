// Importált családi CSV lista + kiegészítő népszerű ételek
// Fix, adatbázis nélküli adatkészlet a GitHub Pages hosztoláshoz.

window.FOOD_CATEGORIES = [
  { id: 'all', label: 'Minden kategória', icon: '🍽️', color: '#D94E28' },
  { id: 'foetelek', label: 'Főételek', icon: '🍖', color: '#D94E28' },
  { id: 'levesek', label: 'Levesek', icon: '🍲', color: '#E07A2B' },
  { id: 'tesztak', label: 'Tészták', icon: '🍝', color: '#C88D22' },
  { id: 'desszertek', label: 'Desszertek', icon: '🍰', color: '#B84A62' },
  { id: 'koretek', label: 'Köretek', icon: '🥔', color: '#3F7D58' },
  { id: 'reggelik', label: 'Reggelik', icon: '🍳', color: '#3B6E8C' },
  { id: 'unnepi', label: 'Ünnepi', icon: '🎄', color: '#7A4E9D' }
];

/**
 * sideMode:
 *  - 'required': főétel, ami mellé klasszikusan köret kell
 *  - 'optional': önálló egytálétel / már tartalmazza a köretet, de kérhető mellé kiegészítő
 *  - 'none': nem igényel köretet (pl. leves, desszert, reggeli, maga a köret)
 */
window.FOOD_ITEMS = [
  // ==========================================
  // FŐÉTELEK - Saját lista (CSV import)
  // ==========================================
  {
    name: 'Kirántott hús',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Krumplipüré', 'Hagymás törtkrumpli', 'Krumplisaláta', 'Hranolky', 'Coleslaw káposztasaláta']
  },
  {
    name: 'Lángos',
    category: 'foetelek',
    source: 'own',
    sideMode: 'optional',
    note: 'Önálló fogás — köret nélkül is teljes.'
  },
  {
    name: 'Knédli + Vadas',
    category: 'foetelek',
    source: 'own',
    sideMode: 'optional',
    note: 'A knédli már benne van köretként.'
  },
  {
    name: 'Bágeros hús',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Hranolky', 'Krumplipüré', 'Édesburgonya']
  },
  {
    name: 'Rakottkrumpli',
    category: 'foetelek',
    source: 'own',
    sideMode: 'optional',
    preferredSides: ['Coleslaw káposztasaláta', 'Répasaláta', 'Uborkasaláta', 'Kovászos uborka'],
    note: 'Önálló egytálétel — egy friss saláta vagy savanyúság jól passzol mellé.'
  },
  {
    name: 'Hurka + kása',
    category: 'foetelek',
    source: 'own',
    sideMode: 'optional',
    preferredSides: ['Hagymás törtkrumpli', 'Krumplipüré', 'Coleslaw káposztasaláta'],
    note: 'A kása már köret, de törtkrumplival vagy salátával is szuper.'
  },
  {
    name: 'Grillcsibe',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Hranolky', 'Édesburgonya', 'Coleslaw káposztasaláta', 'Krumplisaláta']
  },
  {
    name: 'Fordított hús',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Krumplipüré', 'Hagymás törtkrumpli', 'Hranolky']
  },
  {
    name: 'Borzaska',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Krumplipüré', 'Hranolky', 'Répasaláta']
  },
  {
    name: 'Trutyis hús',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Krumplipüré', 'Hranolky', 'Édesburgonya']
  },
  {
    name: 'Töltött hús',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Krumplipüré', 'Hagymás törtkrumpli', 'Rizsa', 'Krumplisaláta']
  },
  {
    name: 'Rántott cukkini',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Krumplipüré', 'Rizsa', 'Hranolky', 'Krumplisaláta', 'Édesburgonya']
  },
  {
    name: 'Kolozsvári rakott káposzta',
    category: 'foetelek',
    source: 'own',
    sideMode: 'optional',
    note: 'Önálló egytálétel — tejföllel és friss kenyérrel teljes.'
  },
  {
    name: 'Spenótos mascarponés csibemell',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Édesburgonya', 'Krumplipüré', 'Kuszkusz / Bulgur', 'Párolt zöldség']
  },
  {
    name: 'Tejfölös-sajtos csibemell',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Krumplipüré', 'Hranolky', 'Édesburgonya']
  },
  {
    name: 'Rakott sajtos csibemell S. Margit féle',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Krumplipüré', 'Hagymás törtkrumpli', 'Répasaláta']
  },
  {
    name: 'Brokkolis csibemell besamel mártással',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Krumplipüré', 'Édesburgonya', 'Tepsis fűszeres krumpli']
  },
  {
    name: 'Palacsintatésztás csibemell',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Krumplipüré', 'Rizsa', 'Hranolky', 'Coleslaw káposztasaláta']
  },
  {
    name: 'Spanyol madár',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Tarhonya', 'Krumplipüré', 'Nokedli / Galuska']
  },
  {
    name: 'Bakonyi sertésborda',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Nokedli / Galuska', 'Rizsa', 'Tarhonya', 'Krumplipüré']
  },
  {
    name: 'Fasírt',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Krumplipüré', 'Hagymás törtkrumpli', 'Krumplisaláta', 'Coleslaw káposztasaláta', 'Rizsa']
  },
  {
    name: 'Pörkölt',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Nokedli / Galuska', 'Tarhonya', 'Rizsa', 'Hagymás törtkrumpli']
  },
  {
    name: 'Harcsapaprikás túróscsuszával',
    category: 'foetelek',
    source: 'own',
    sideMode: 'optional',
    note: 'A túróscsusza már benne van köretként.'
  },
  {
    name: 'Kárpáti borzaska',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Hranolky', 'Krumplipüré', 'Édesburgonya']
  },
  {
    name: 'Csibemell őzgerincformában sütve',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Krumplipüré', 'Rizsa', 'Krumplisaláta', 'Répasaláta']
  },
  {
    name: 'Bryndzové halušky',
    category: 'foetelek',
    source: 'own',
    sideMode: 'optional',
    note: 'Önálló fogás — sült szalonnával teljes.'
  },
  {
    name: 'Becsinált',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Nokedli / Galuska', 'Krumplipüré']
  },
  {
    name: 'Hortobágyi húsos palacsinta',
    category: 'foetelek',
    source: 'own',
    sideMode: 'optional',
    note: 'Önálló fogás — paprikás mártással teljes.'
  },
  {
    name: 'Paprikás csirke',
    category: 'foetelek',
    source: 'own',
    sideMode: 'required',
    preferredSides: ['Nokedli / Galuska', 'Tarhonya', 'Rizsa', 'Krumplipüré']
  },

  // FŐÉTELEK - Kiegészített lista
  {
    name: 'Lecsó',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'optional',
    preferredSides: ['Rizsa', 'Tarhonya'],
    note: 'Önálló fogás friss kenyérrel, vagy rizzsel/tarhonyával.'
  },
  {
    name: 'Brassói aprópecsenye',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'optional',
    preferredSides: ['Uborkasaláta', 'Kovászos uborka', 'Coleslaw káposztasaláta'],
    note: 'A sült krumpli már benne van, egy savanyúság jól illik mellé.'
  },
  {
    name: 'Töltött paprika',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'optional',
    preferredSides: ['Krumplipüré', 'Hagymás törtkrumpli', 'Petrezselymes krumpli']
  },
  {
    name: 'Rántott sajt',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'required',
    preferredSides: ['Hranolky', 'Rizsa', 'Rizibizi', 'Krumplipüré', 'Krumplisaláta']
  },
  {
    name: 'Rántott gomba',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Hranolky', 'Krumplipüré', 'Rizibizi']
  },
  {
    name: 'Gombapaprikás',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'required',
    preferredSides: ['Nokedli / Galuska', 'Rizsa', 'Tarhonya']
  },
  {
    name: 'Chili con carne',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'required',
    preferredSides: ['Rizsa', 'Kuszkusz / Bulgur', 'Édesburgonya']
  },
  {
    name: 'Cigánypecsenye',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'required',
    preferredSides: ['Hranolky', 'Tepsis fűszeres krumpli', 'Hagymás törtkrumpli', 'Coleslaw káposztasaláta']
  },
  {
    name: 'Borsófőzelék feltéttel',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'optional',
    note: 'Önálló fogás tükörtojással, virslivel vagy fasírttal.'
  },
  {
    name: 'Krumplifőzelék fasírttal',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'optional',
    note: 'Önálló egytálétel.'
  },
  {
    name: 'Tökfőzelék',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'optional',
    note: 'Önálló fogás — pörkölttel, fasírttal vagy tükörtojással.'
  },
  {
    name: 'Stefánia vagdalt',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'required',
    preferredSides: ['Krumplipüré', 'Hagymás törtkrumpli', 'Krumplisaláta', 'Rizsa']
  },
  {
    name: 'Sült oldalas',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'required',
    preferredSides: ['Hagymás törtkrumpli', 'Tepsis fűszeres krumpli', 'Párolt lilakáposzta', 'Coleslaw káposztasaláta']
  },
  {
    name: 'Vörösboros marhapörkölt',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'required',
    preferredSides: ['Nokedli / Galuska', 'Tarhonya', 'Hagymás törtkrumpli']
  },
  {
    name: 'Tócsni / Lapcsánka',
    category: 'foetelek',
    source: 'extended',
    sideMode: 'optional',
    note: 'Önálló fogás tejföllel és reszelt sajttal.'
  },

  // ==========================================
  // LEVESEK - Saját lista (CSV import)
  // ==========================================
  { name: 'Húsleves', category: 'levesek', source: 'own', sideMode: 'none' },
  { name: 'Lencseleves', category: 'levesek', source: 'own', sideMode: 'none' },
  { name: 'Zöldség leves', category: 'levesek', source: 'own', sideMode: 'none' },
  { name: 'Tárkonyos csirkeragu', category: 'levesek', source: 'own', sideMode: 'none' },
  { name: 'Cukkini krémleves', category: 'levesek', source: 'own', sideMode: 'none' },
  { name: 'Savanyú bableves', category: 'levesek', source: 'own', sideMode: 'none' },
  { name: 'Cukorborsóleves', category: 'levesek', source: 'own', sideMode: 'none' },
  { name: 'Tejes leves', category: 'levesek', source: 'own', sideMode: 'none' },
  { name: 'Zöldséges bableves', category: 'levesek', source: 'own', sideMode: 'none' },

  // LEVESEK - Kiegészített lista
  { name: 'Gulyásleves', category: 'levesek', source: 'extended', sideMode: 'none' },
  { name: 'Paradicsomleves', category: 'levesek', source: 'extended', sideMode: 'none' },
  { name: 'Frankfurti leves', category: 'levesek', source: 'extended', sideMode: 'none' },
  { name: 'Sütőtök krémleves', category: 'levesek', source: 'extended', sideMode: 'none' },
  { name: 'Fokhagymakrémleves', category: 'levesek', source: 'extended', sideMode: 'none' },
  { name: 'Brokkoli krémleves', category: 'levesek', source: 'extended', sideMode: 'none' },
  { name: 'Hideg meggyleves', category: 'levesek', source: 'extended', sideMode: 'none' },
  { name: 'Májgaluskaleves', category: 'levesek', source: 'extended', sideMode: 'none' },
  { name: 'Tojásleves', category: 'levesek', source: 'extended', sideMode: 'none' },
  { name: 'Karfiolleves', category: 'levesek', source: 'extended', sideMode: 'none' },

  // ==========================================
  // DESSZERTEK - Saját lista (CSV import)
  // ==========================================
  { name: 'Banános tekercs', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Méteres', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Felhő', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Zserbó', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Bebekekszes süti', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Mézes', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Palacsinta', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Lábatlan', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Kinder bueno szelet', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Linzer', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Amerikai krémes', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Krémes', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Rétes', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Diókrémes kávés süti', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Sajttorta', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Kókuszkocka', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Kókuszkalapok (kokosky)', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Tiramisu', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Hidegtorta', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Almás pite', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Fánk', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Muffin', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Nutellás kifli', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Gyümölcsös piskóta (zselé)', category: 'desszertek', source: 'own', sideMode: 'none' },
  { name: 'Képviselőfánk', category: 'desszertek', source: 'own', sideMode: 'none' },

  // DESSZERTEK - Kiegészített lista
  { name: 'Somlói galuska', category: 'desszertek', source: 'extended', sideMode: 'none' },
  { name: 'Madártej', category: 'desszertek', source: 'extended', sideMode: 'none' },
  { name: 'Tejbegríz', category: 'desszertek', source: 'extended', sideMode: 'none' },
  { name: 'Máglyarakás', category: 'desszertek', source: 'extended', sideMode: 'none' },
  { name: 'Piskótatekercs', category: 'desszertek', source: 'extended', sideMode: 'none' },
  { name: 'Brownie', category: 'desszertek', source: 'extended', sideMode: 'none' },
  { name: 'Meggyes pite', category: 'desszertek', source: 'extended', sideMode: 'none' },
  { name: 'Túrógombóc', category: 'desszertek', source: 'extended', sideMode: 'none' },
  { name: 'Gundel palacsinta', category: 'desszertek', source: 'extended', sideMode: 'none' },
  { name: 'Rákóczi túrós', category: 'desszertek', source: 'extended', sideMode: 'none' },

  // ==========================================
  // TÉSZTÁK - Saját lista (CSV import)
  // ==========================================
  { name: 'Penne arrabbiata', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Lasagne', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Kínai sült tészta', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Aranygaluska', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Gőzgombóc', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Hajtovány', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Túrós batyu', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Lepények', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Sonkás tészta', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Rongyos', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Tojásos tészta', category: 'tesztak', source: 'own', sideMode: 'none' },
  { name: 'Pizza', category: 'tesztak', source: 'own', sideMode: 'none' },

  // TÉSZTÁK - Kiegészített lista
  { name: 'Bolognai spagetti', category: 'tesztak', source: 'extended', sideMode: 'none' },
  { name: 'Carbonara spagetti', category: 'tesztak', source: 'extended', sideMode: 'none' },
  { name: 'Túrós csusza', category: 'tesztak', source: 'extended', sideMode: 'none' },
  { name: 'Káposztás tészta', category: 'tesztak', source: 'extended', sideMode: 'none' },
  { name: 'Mákos tészta', category: 'tesztak', source: 'extended', sideMode: 'none' },
  { name: 'Krumplis tészta', category: 'tesztak', source: 'extended', sideMode: 'none' },
  { name: 'Milánói makaróni', category: 'tesztak', source: 'extended', sideMode: 'none' },
  { name: 'Kakaós csiga', category: 'tesztak', source: 'extended', sideMode: 'none' },
  { name: 'Szilvás gombóc', category: 'tesztak', source: 'extended', sideMode: 'none' },
  { name: 'Tejszínes-gombás penne', category: 'tesztak', source: 'extended', sideMode: 'none' },

  // ==========================================
  // KÖRETEK - Saját lista (CSV import)
  // ==========================================
  { name: 'Rizsa', category: 'koretek', source: 'own', sideMode: 'none' },
  { name: 'Hagymás törtkrumpli', category: 'koretek', source: 'own', sideMode: 'none' },
  { name: 'Krumplipüré', category: 'koretek', source: 'own', sideMode: 'none' },
  { name: 'Krumplisaláta', category: 'koretek', source: 'own', sideMode: 'none' },
  { name: 'Coleslaw káposztasaláta', category: 'koretek', source: 'own', sideMode: 'none' },
  { name: 'Répasaláta', category: 'koretek', source: 'own', sideMode: 'none' },
  { name: 'Hranolky', category: 'koretek', source: 'own', sideMode: 'none' },
  { name: 'Édesburgonya', category: 'koretek', source: 'own', sideMode: 'none' },

  // KÖRETEK - Kiegészített lista
  { name: 'Nokedli / Galuska', category: 'koretek', source: 'extended', sideMode: 'none' },
  { name: 'Tarhonya', category: 'koretek', source: 'extended', sideMode: 'none' },
  { name: 'Rizibizi', category: 'koretek', source: 'extended', sideMode: 'none' },
  { name: 'Petrezselymes krumpli', category: 'koretek', source: 'extended', sideMode: 'none' },
  { name: 'Tepsis fűszeres krumpli', category: 'koretek', source: 'extended', sideMode: 'none' },
  { name: 'Párolt zöldség', category: 'koretek', source: 'extended', sideMode: 'none' },
  { name: 'Kuszkusz / Bulgur', category: 'koretek', source: 'extended', sideMode: 'none' },
  { name: 'Uborkasaláta', category: 'koretek', source: 'extended', sideMode: 'none' },
  { name: 'Kovászos uborka', category: 'koretek', source: 'extended', sideMode: 'none' },
  { name: 'Párolt lilakáposzta', category: 'koretek', source: 'extended', sideMode: 'none' },

  // ==========================================
  // REGGELIK - Saját lista (CSV import)
  // ==========================================
  { name: 'Zabkása', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Halas pomazanka', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Tojásos pomazanka', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Kötözött szalámi', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Kolbász', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Melegszendvics', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Treska', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Tojásrántotta', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Tükörtojás', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Croque monsieur szendvics', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Gombás sajtos melegszendvics', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Virsli főzve', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Bundáskenyér', category: 'reggelik', source: 'own', sideMode: 'none' },
  { name: 'Török tojás', category: 'reggelik', source: 'own', sideMode: 'none' },

  // REGGELIK - Kiegészített lista
  { name: 'Körözött', category: 'reggelik', source: 'extended', sideMode: 'none' },
  { name: 'Gofri', category: 'reggelik', source: 'extended', sideMode: 'none' },
  { name: 'Amerikai palacsinta', category: 'reggelik', source: 'extended', sideMode: 'none' },
  { name: 'Shakshuka', category: 'reggelik', source: 'extended', sideMode: 'none' },
  { name: 'Avokádós pirítós', category: 'reggelik', source: 'extended', sideMode: 'none' },
  { name: 'Granola joghurttal', category: 'reggelik', source: 'extended', sideMode: 'none' },
  { name: 'Sonkás-sajtos omlett', category: 'reggelik', source: 'extended', sideMode: 'none' },
  { name: 'Francia pirítós', category: 'reggelik', source: 'extended', sideMode: 'none' },

  // ==========================================
  // ÜNNEPI - Saját lista (CSV import)
  // ==========================================
  { name: 'Húsvéti kalács', category: 'unnepi', source: 'own', sideMode: 'none' },
  { name: 'Bejgli', category: 'unnepi', source: 'own', sideMode: 'none' },
  { name: 'Sonka + tojás', category: 'unnepi', source: 'own', sideMode: 'none' },
  { name: 'Sárgatúró', category: 'unnepi', source: 'own', sideMode: 'none' },
  { name: 'Porhanyós kifli', category: 'unnepi', source: 'own', sideMode: 'none' },
  { name: 'Mézeskalács', category: 'unnepi', source: 'own', sideMode: 'none' },
  { name: 'Linzer', category: 'unnepi', source: 'own', sideMode: 'none' },

  // ÜNNEPI - Kiegészített lista
  { name: 'Halászlé', category: 'unnepi', source: 'extended', sideMode: 'none' },
  { name: 'Töltött káposzta', category: 'unnepi', source: 'extended', sideMode: 'optional', note: 'Önálló ünnepi fogás — friss kenyérrel és tejföllel.' },
  { name: 'Mákos guba', category: 'unnepi', source: 'extended', sideMode: 'none' },
  { name: 'Kocsonya', category: 'unnepi', source: 'extended', sideMode: 'none' },
  { name: 'Franciasaláta', category: 'unnepi', source: 'extended', sideMode: 'none' },
  { name: 'Kaszinótojás', category: 'unnepi', source: 'extended', sideMode: 'none' },
  { name: 'Sült kacsacomb', category: 'unnepi', source: 'extended', sideMode: 'required', preferredSides: ['Párolt lilakáposzta', 'Hagymás törtkrumpli', 'Krumplipüré'] }
];
