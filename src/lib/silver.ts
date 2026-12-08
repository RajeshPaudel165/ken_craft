// Categories for the "Silver jewelry" menu. Safe for client code: no product data.
type Kind = "rings" | "pendants" | "earrings" | "bracelets" | "chains";
export type SilverItem = { slug: string; name: string; kind?: Kind; match?: RegExp };
export type SilverGroup = SilverItem & { items: SilverItem[] };

const cz = /\bcz\b|cubic zirconia/i;
const opal = /\bopal\b/i;
const stone = /larimar|onyx|amethyst|topaz|sapphire|tanzanite|turquoise|morganite|garnet|aquamarine|emerald|ruby|peridot|\bstone\b/i;
const sea = /\b(sea|turtle|dolphin|whale|fish|starfish|seahorse|shark|octopus|crab|mermaid|anchor|seashell|stingray)\b/i;
const larimar = /larimar/i;
const plain = /\bplain\b/i;

const group = (slug: string, name: string, kind: Kind | undefined, items: [string, string, RegExp][]): SilverGroup => ({
  slug,
  name,
  kind,
  items: items.map(([id, label, match]) => ({ slug: `${slug}-${id}`, name: label, kind, match })),
});

export const silverGroups: SilverGroup[] = [
  group("rings", "All silver rings", "rings", [
    ["plain", "Plain rings", plain],
    ["cz", "CZ rings", cz],
    ["opal", "Opal rings", opal],
    ["stone", "Stone rings", stone],
    ["infinity", "Infinity rings", /infinity/i],
    ["claddagh", "Claddagh rings", /claddagh/i],
    ["eternity", "Eternity bands", /eternity/i],
    ["mens", "Men's rings", /\bmen'?s\b/i],
    ["wedding-sets", "Wedding sets", /wedding set|bridal/i],
    ["wedding-bands", "Plain wedding bands", /wedding band/i],
    ["sea-life", "Sea life rings", sea],
    ["larimar", "Larimar rings", larimar],
  ]),
  group("pendants", "All silver pendants", "pendants", [
    ["plain", "Plain pendants", plain],
    ["cz", "CZ pendants", cz],
    ["opal", "Opal pendants", opal],
    ["stone", "Stone pendants", stone],
    ["sets", "Pendant & earring sets", /\bset\b/i],
    ["station", "Station necklaces", /station|by the yard|by yard/i],
    ["sea-life", "Sea life pendants", sea],
    ["larimar", "Larimar pendants", larimar],
  ]),
  group("earrings", "All silver earrings", "earrings", [
    ["studs", "Studs & casting", /\bstud|casting/i],
    ["plain", "Plain earrings", plain],
    ["cz", "CZ earrings", cz],
    ["opal", "Opal earrings", opal],
    ["stone", "Stone earrings", stone],
    ["hoops", "Hoop earrings", /\bhoop|huggie/i],
    ["electroform", "Electroform earrings", /electroform/i],
    ["micro-pave", "Micro pavé studs", /micro ?pave.*stud/i],
    ["sea-life", "Sea life earrings", sea],
    ["larimar", "Larimar earrings", larimar],
  ]),
  group("bracelets", "All silver bracelets", "bracelets", [
    ["plain", "Plain bracelets", plain],
    ["cz", "CZ bracelets", cz],
    ["opal", "Opal bracelets", opal],
    ["stone", "Stone bracelets", stone],
    ["chain", "Chain bracelets", /chain|\blink\b/i],
    ["id", "ID bracelets", /\bid\b/i],
    ["anklets", "Silver anklets", /anklet/i],
    ["bola", "Bola bracelets", /\bbola\b/i],
    ["sea-life", "Sea life bracelets", sea],
    ["larimar", "Larimar bracelets", larimar],
  ]),
  group("chains", "All silver chains", "chains", [
    ["box", "Box chains", /\bbox\b/i],
    ["snake", "Snake chains", /snake/i],
    ["rolo", "Rolo chains", /rolo/i],
    ["figaro", "Figaro link chains", /figaro/i],
    ["curb", "Curb link chains", /\bcurb\b/i],
    ["mariner", "Mariner chains", /mariner/i],
    ["rope", "Rope chains", /\brope\b/i],
    ["wheat", "Wheat & popcorn chains", /wheat|popcorn/i],
    ["bead", "Ball bead chains", /\b(ball|bead)\b/i],
    ["choker", "Choker necklaces", /choker/i],
    ["tennis", "CZ tennis necklaces", /tennis necklace/i],
  ]),
  group("jewelry", "Silver collections", undefined, [
    ["larimar", "Larimar", larimar],
    ["opal", "Opal", opal],
    ["morganite", "Morganite", /morganite/i],
    ["evil-eye", "Evil eye", /evil eye/i],
    ["sea-life", "Sea life", sea],
    ["animal", "Animal", /\b(animal|cat|dog|elephant|owl|horse|butterfly|dragonfly|bird|snake charm|frog|bear|lion)\b/i],
    ["tree-of-life", "Tree of life", /tree of life/i],
    ["religious", "Religious", /\b(cross|chai|hamsa|saint|jesus|star of david|religious|angel)\b/i],
    ["infinity", "Infinity", /infinity/i],
    ["heart", "Heart", /\bheart/i],
    ["rose-gold", "Rose gold plated", /rose gold/i],
    ["yellow-gold", "Yellow gold plated", /yellow gold/i],
    ["micro-pave", "Micro pavé", /micro ?pave/i],
  ]),
];

export const findSilver = (slug: string) => {
  for (const g of silverGroups) {
    if (g.slug === slug) return { group: g, item: g as SilverItem };
    const item = g.items.find((i) => i.slug === slug);
    if (item) return { group: g, item };
  }
};

type Matchable = { name: string; department: string; keywords?: string };

export function matchesSilver(p: Matchable, item: SilverItem) {
  const text = `${p.name} ${p.keywords ?? ""}`;
  if (item.kind) {
    const kind = p.department === "chain" ? "chains" : p.department.split("-")[1];
    // A pendant and earring set belongs under both.
    const inSet = /\bset\b/i.test(p.name) && new RegExp(item.kind.slice(0, -1), "i").test(p.name);
    if (kind !== item.kind && !inSet) return false;
  }
  return item.match ? item.match.test(text) : true;
}
