/**
 * Motore di autotraduzione gastronomica client-side per Tenuta Mezzana.
 * Traduce automaticamente nomi piatti, descrizioni, allergeni, vini, materie prime e citazioni
 * dall'italiano verso EN, FR, DE, ES, mantenendo i nomi propri tradizionali (es. Pasticciotto, Sagne 'Ncannulate)
 * con contesto comprensibile nelle altre lingue.
 */

export const SUPPORTED_LANGUAGES = [
  { code: 'it', label: 'Italiano', short: 'IT', flag: '🇮🇹' },
  { code: 'en', label: 'English', short: 'EN', flag: '🇬🇧' },
  { code: 'fr', label: 'Français', short: 'FR', flag: '🇫🇷' },
  { code: 'de', label: 'Deutsch', short: 'DE', flag: '🇩🇪' },
  { code: 'es', label: 'Español', short: 'ES', flag: '🇪🇸' },
];

const PHRASE_DICT = [
  // Forme composte e frasi ricorrenti prima delle singole parole
  ['fatti in casa', { en: 'homemade', fr: 'faits maison', de: 'hausgemacht', es: 'caseros' }],
  ['fatte in casa', { en: 'homemade', fr: 'faites maison', de: 'hausgemacht', es: 'caseras' }],
  ['fatto in casa', { en: 'homemade', fr: 'fait maison', de: 'hausgemacht', es: 'casero' }],
  ['olio extravergine d\'oliva', { en: 'extra virgin olive oil', fr: 'huile d\'olive vierge extra', de: 'natives Olivenöl extra', es: 'aceite de oliva virgen extra' }],
  ['olio nuovo', { en: 'new-harvest olive oil', fr: 'huile d\'olive nouvelle', de: 'frisches Olivenöl', es: 'aceite de oliva nuevo' }],
  ['olio evo', { en: 'extra virgin olive oil', fr: 'huile d\'olive vierge extra', de: 'natives Olivenöl extra', es: 'aceite de oliva virgen extra' }],
  ['dell\'orto', { en: 'from our garden', fr: 'du potager', de: 'aus unserem Garten', es: 'de nuestra huerta' }],
  ['in tenuta', { en: 'on the estate', fr: 'au domaine', de: 'auf dem Landgut', es: 'en la finca' }],
  ['della tenuta', { en: 'of the estate', fr: 'du domaine', de: 'des Landguts', es: 'de la finca' }],
  ['della masseria', { en: 'from the farmhouse', fr: 'de la ferme', de: 'vom Gutshof', es: 'de la masía' }],
  ['della tradizione salentina', { en: 'in traditional Salento style', fr: 'selon la tradition du Salento', de: 'nach Salento-Tradition', es: 'según la tradición del Salento' }],
  ['della tradizione', { en: 'traditional', fr: 'traditionnel', de: 'traditionell', es: 'tradicional' }],
  ['della casa', { en: 'of the house', fr: 'maison', de: 'des Hauses', es: 'de la casa' }],
  ['alla griglia', { en: 'grilled', fr: 'grillé', de: 'vom Grill', es: 'a la parrilla' }],
  ['al forno', { en: 'oven-roasted', fr: 'rôti au four', de: 'aus dem Ofen', es: 'al horno' }],
  ['al ragù', { en: 'with slow-cooked ragù', fr: 'au ragoût mijoté', de: 'mit geschmortem Ragù', es: 'con ragú tradicional' }],
  ['erbe aromatiche', { en: 'aromatic herbs', fr: 'herbes aromatiques', de: 'aromatischen Kräutern', es: 'hierbas aromáticas' }],
  ['scorza di limone', { en: 'lemon zest', fr: 'zeste de citron', de: 'Zitronenschale', es: 'ralladura de limón' }],
  ['fior di latte', { en: 'fior di latte mozzarella', fr: 'mozzarella fior di latte', de: 'Fior-di-Latte-Mozzarella', es: 'mozzarella fior di latte' }],
  ['crema e amarena', { en: 'custard cream and black cherry', fr: 'crème pâtissière et griotte', de: 'Vanillecreme und Sauerkirsche', es: 'crema pastelera y guinda' }],
  ['olive leccine', { en: 'Leccino olives', fr: 'olives Leccine', de: 'Leccino-Oliven', es: 'aceitunas Leccine' }],
  ['pescato locale', { en: 'local catch of the day', fr: 'pêche locale du jour', de: 'lokaler Tagesfang', es: 'pesca local del día' }],
  ['menù fisso di terra', { en: 'Land Tasting Set Menu', fr: 'Menu Dégustation de Terre', de: 'Festes Land-Menü', es: 'Menú Degustación de Tierra' }],
  ['menù fisso di mare', { en: 'Sea Tasting Set Menu', fr: 'Menu Dégustation de Mer', de: 'Festes Meeres-Menü', es: 'Menú Degustación de Mar' }],
  ['percorso completo', { en: 'complete tasting journey', fr: 'parcours complet', de: 'komplettes Genussmenü', es: 'recorrido completo' }],
  ['assaggi caldi e freddi', { en: 'warm and cold tastings', fr: 'dégustations chaudes et froides', de: 'warme und kalte Kostproben', es: 'degustaciones frías y calientes' }],
  ['grani antichi', { en: 'ancient grains', fr: 'blés anciens', de: 'Urgetreide', es: 'trigos antiguos' }],
  ['frutti di mare', { en: 'seafood', fr: 'fruits de mer', de: 'Meeresfrüchte', es: 'mariscos' }],
];

const WORD_DICT = {
  antipasto: { en: 'starter', fr: 'entrée', de: 'Vorspeise', es: 'entrante' },
  antipasti: { en: 'starters', fr: 'entrées', de: 'Vorspeisen', es: 'entrantes' },
  primo: { en: 'first course', fr: 'premier plat', de: 'erster Gang', es: 'primer plato' },
  secondo: { en: 'main course', fr: 'plat principal', de: 'Hauptgericht', es: 'segundo plato' },
  dessert: { en: 'dessert', fr: 'dessert', de: 'Dessert', es: 'postre' },
  dolci: { en: 'desserts', fr: 'desserts', de: 'Desserts', es: 'postres' },
  pasta: { en: 'pasta', fr: 'pâtes', de: 'Pasta', es: 'pasta' },
  gamberi: { en: 'prawns', fr: 'crevettes', de: 'Garnelen', es: 'gambas' },
  zucchine: { en: 'courgettes', fr: 'courgettes', de: 'Zucchini', es: 'calabacines' },
  pomodorini: { en: 'cherry tomatoes', fr: 'tomates cerises', de: 'Kirschtomaten', es: 'tomates cherry' },
  pomodori: { en: 'tomatoes', fr: 'tomates', de: 'Tomaten', es: 'tomates' },
  basilico: { en: 'fresh basil', fr: 'basilic frais', de: 'frisches Basilikum', es: 'albahaca fresca' },
  patate: { en: 'potatoes', fr: 'pommes de terre', de: 'Kartoffeln', es: 'patatas' },
  capperi: { en: 'capers', fr: 'câpres', de: 'Kapern', es: 'alcaparras' },
  verdure: { en: 'vegetables', fr: 'légumes', de: 'Gemüse', es: 'verduras' },
  grigliate: { en: 'grilled', fr: 'grillés', de: 'gegrillt', es: 'a la parrilla' },
  pastellate: { en: 'battered & crispy', fr: 'en beignets croustillants', de: 'im Ausbackteig', es: 'rebozadas' },
  formaggi: { en: 'artisanal cheeses', fr: 'fromages artisanaux', de: 'handwerkliche Käse', es: 'quesos artesanales' },
  salumi: { en: 'cured meats', fr: 'charcuterie', de: 'Wurstwaren', es: 'embutidos' },
  locali: { en: 'local', fr: 'locaux', de: 'lokal', es: 'locales' },
  bruschette: { en: 'toasted bruschetta', fr: 'bruschettas grillées', de: 'geröstete Bruschetta', es: 'brusquetas tostadas' },
  agnellino: { en: 'milk-fed lamb', fr: 'agneau de lait', de: 'Milchlamm', es: 'cordero lechal' },
  grigliata: { en: 'mixed grill', fr: 'grillade mixte', de: 'Grillplatte', es: 'parrillada' },
  carne: { en: 'meat', fr: 'viande', de: 'Fleisch', es: 'carne' },
  frittura: { en: 'crispy fry', fr: 'friture', de: 'Frittiertes', es: 'fritura' },
  pesce: { en: 'fish', fr: 'poisson', de: 'Fisch', es: 'pescado' },
  spada: { en: 'swordfish', fr: 'espadon', de: 'Schwertfisch', es: 'pez espada' },
  tagliere: { en: 'tasting board', fr: 'planche dégustation', de: 'Genießerbrett', es: 'tabla degustación' },
  caldo: { en: 'warm', fr: 'chaud', de: 'warm', es: 'caliente' },
  artigianale: { en: 'artisanal', fr: 'artisanal', de: 'handwerklich', es: 'artesanal' },
  selezione: { en: 'selection', fr: 'sélection', de: 'Auswahl', es: 'selección' },
  vini: { en: 'wines', fr: 'vins', de: 'Weine', es: 'vinos' },
  salentini: { en: 'from Salento', fr: 'du Salento', de: 'aus dem Salento', es: 'del Salento' },
  salentino: { en: 'Salento-style', fr: 'du Salento', de: 'aus dem Salento', es: 'salentino' },
  fresco: { en: 'fresh', fr: 'frais', de: 'frisch', es: 'fresco' },
  freschi: { en: 'fresh', fr: 'frais', de: 'frisch', es: 'frescos' },
  ricco: { en: 'rich', fr: 'riche', de: 'reichhaltig', es: 'rico' },
  saporito: { en: 'flavourful', fr: 'savoureux', de: 'würzig', es: 'sabroso' },
  ortaggi: { en: 'garden vegetables', fr: 'légumes du potager', de: 'Gartengemüse', es: 'hortalizas' },
  glutine: { en: 'Gluten', fr: 'Gluten', de: 'Gluten', es: 'Gluten' },
  lattosio: { en: 'Dairy', fr: 'Lactose', de: 'Laktose', es: 'Lácteos' },
  crostacei: { en: 'Crustaceans', fr: 'Crustacés', de: 'Krebstiere', es: 'Crustáceos' },
  molluschi: { en: 'Molluscs', fr: 'Mollusques', de: 'Weichtiere', es: 'Moluscos' },
  uova: { en: 'Eggs', fr: 'Œufs', de: 'Eier', es: 'Huevos' },
  solfiti: { en: 'Sulphites', fr: 'Sulfites', de: 'Sulfite', es: 'Sulfitos' },
  frutta: { en: 'fruit', fr: 'fruits', de: 'Obst', es: 'fruta' },
  con: { en: 'with', fr: 'avec', de: 'mit', es: 'con' },
  tra: { en: 'featuring', fr: 'entre', de: 'mit', es: 'entre' },
  raccolta: { en: 'harvest', fr: 'récolte', de: 'Ernte', es: 'cosecha' },
  raccolte: { en: 'harvested', fr: 'récoltées', de: 'geerntet', es: 'cosechadas' },
  terra: { en: 'land', fr: 'terre', de: 'Land', es: 'tierra' },
  mare: { en: 'sea', fr: 'mer', de: 'Meer', es: 'mar' },
};

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Traduce un testo italiano in una lingua target usando il dizionario culinario.
 */
export function autoTranslateText(italianText, targetLang) {
  if (!italianText || typeof italianText !== 'string') return '';
  if (targetLang === 'it') return italianText;

  let result = italianText;

  for (const [phrase, map] of PHRASE_DICT) {
    if (!map[targetLang]) continue;
    const regex = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, 'gi');
    result = result.replace(regex, (match) => {
      const rep = map[targetLang];
      if (match[0] === match[0].toUpperCase()) {
        return rep.charAt(0).toUpperCase() + rep.slice(1);
      }
      return rep;
    });
  }

  for (const [word, map] of Object.entries(WORD_DICT)) {
    if (!map[targetLang]) continue;
    const regex = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'gi');
    result = result.replace(regex, (match) => {
      const rep = map[targetLang];
      if (match[0] === match[0].toUpperCase()) {
        return rep.charAt(0).toUpperCase() + rep.slice(1);
      }
      return rep;
    });
  }

  return result;
}

/**
 * Genera o aggiorna un oggetto multilingua { it, en, fr, de, es } partendo dal testo italiano.
 * Se forceOverwrite = false, conserva eventuali rifiniture manuali già presenti.
 */
export function buildMultilingualField(italianValue, existingObj = {}, forceOverwrite = false) {
  const base = typeof existingObj === 'object' && existingObj !== null ? { ...existingObj } : {};
  base.it = italianValue;
  for (const lang of ['en', 'fr', 'de', 'es']) {
    if (forceOverwrite || !base[lang] || !base[lang].trim()) {
      base[lang] = autoTranslateText(italianValue, lang);
    }
  }
  return base;
}

/**
 * Helper sicuro per leggere un campo multilingua nella lingua selezionata con fallback italiano.
 */
export function tField(value, lang) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[lang] || value.it || Object.values(value)[0] || '';
}
