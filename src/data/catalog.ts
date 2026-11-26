export type ProductCategory = "Drinkware" | "Leather Goods" | "Fashion" | "Carry";

export type ProductId =
  | "hydra-bottle"
  | "atelier-leather-pouch"
  | "studio-heavyweight-hoodie"
  | "atelier-structured-cap"
  | "carryall-canvas-tote";

export type TechniqueId =
  | "none"
  | "laser-etch"
  | "uv-print"
  | "blind-deboss"
  | "gold-foil"
  | "silver-foil"
  | "chain-embroidery"
  | "puff-print"
  | "raised-embroidery"
  | "woven-patch"
  | "leather-patch";

export type FontChoiceId = "space-grotesk" | "cormorant" | "caveat" | "jetbrains-mono";

export type ZoneId = "primary" | "secondary" | "accent";

export interface SwatchOption {
  id: string;
  name: string;
  hex: string;
  deltaCents: number;
  finishTag?: string;
}

export interface ProductZone {
  id: ZoneId;
  label: string;
  description: string;
  swatches: SwatchOption[];
}

export interface MaterialOption {
  id: string;
  name: string;
  subtitle: string;
  deltaCents: number;
  grainType: "powder" | "brushed" | "titanium" | "pebbled" | "calfskin" | "nubuck" | "terry" | "fleece" | "organic" | "twill" | "waxed" | "corduroy" | "duck" | "nylon";
  swatchHex: string;
}

export interface TechniqueOption {
  id: TechniqueId;
  name: string;
  shortNote: string;
  deltaCents: number;
  fixedInkHex?: string;
}

export interface DesignerPreset {
  id: string;
  name: string;
  materialId: string;
  zones: Record<ZoneId, string>;
  text: string;
  textLine2?: string;
  fontId: FontChoiceId;
  techniqueId: TechniqueId;
  inkHex: string;
}

export interface CustomProduct {
  id: ProductId;
  skuPrefix: string;
  name: string;
  category: ProductCategory;
  tagline: string;
  description: string;
  basePriceCents: number;
  leadTimeDays: number;
  studioImage: string;
  printZoneMm: { width: number; height: number; label: string };
  safeZoneBox: { xPct: number; yPct: number; wPct: number; hPct: number };
  materials: MaterialOption[];
  zones: ProductZone[];
  techniques: TechniqueOption[];
  textInkPalette: SwatchOption[];
  presets: DesignerPreset[];
  shopifyVariantId: string;
}

export interface FontChoice {
  id: FontChoiceId;
  name: string;
  styleTag: string;
  cssFamily: string;
  sample: string;
}

export interface SampleEmblem {
  id: string;
  name: string;
  category: string;
  dataUrl: string;
}

export const TEXT_FONTS: FontChoice[] = [
  {
    id: "space-grotesk",
    name: "Space Grotesk",
    styleTag: "Architectural Sans",
    cssFamily: '"Space Grotesk", sans-serif',
    sample: "STUDIO 01",
  },
  {
    id: "cormorant",
    name: "Cormorant Atelier",
    styleTag: "Editorial Serif",
    cssFamily: '"Cormorant Garamond", Georgia, serif',
    sample: "B.A.",
  },
  {
    id: "caveat",
    name: "Signature Script",
    styleTag: "Handcrafted Ink",
    cssFamily: '"Caveat", cursive',
    sample: "Bola",
  },
  {
    id: "jetbrains-mono",
    name: "JetBrains Stencil",
    styleTag: "Technical Mono",
    cssFamily: '"JetBrains Mono", monospace',
    sample: "UNIT-26",
  },
];

const svgToDataUrl = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const SAMPLE_EMBLEMS: SampleEmblem[] = [
  {
    id: "compass-crest",
    name: "Atelier Compass",
    category: "Monogram Crest",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <rect width="256" height="256" fill="#FFFFFF"/>
        <circle cx="128" cy="128" r="88" fill="none" stroke="#111827" stroke-width="8"/>
        <circle cx="128" cy="128" r="70" fill="none" stroke="#111827" stroke-width="2.5" stroke-dasharray="6 6"/>
        <path d="M128 46L146 110L210 128L146 146L128 210L110 146L46 128L110 110Z" fill="#111827"/>
        <circle cx="128" cy="128" r="14" fill="#FFFFFF"/>
      </svg>
    `),
  },
  {
    id: "studio-monolith",
    name: "Geometric Arch",
    category: "Fashion Emblem",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <rect width="256" height="256" fill="#FFFFFF"/>
        <path d="M58 202V112C58 73.34 89.34 42 128 42C166.66 42 198 73.34 198 112V202H164V114C164 94.12 147.88 78 128 78C108.12 78 92 94.12 92 114V202H58Z" fill="#111827"/>
        <circle cx="128" cy="126" r="18" fill="#2563EB"/>
        <rect x="58" y="212" width="140" height="10" rx="5" fill="#111827"/>
      </svg>
    `),
  },
  {
    id: "botanical-mark",
    name: "Botanical Sprig",
    category: "Lifestyle Mark",
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">
        <rect width="256" height="256" fill="#FFFFFF"/>
        <path d="M128 216C128 156 128 96 128 44" stroke="#111827" stroke-width="8" stroke-linecap="round"/>
        <path d="M128 164C92 162 66 138 66 106C98 106 124 128 128 164Z" fill="#111827"/>
        <path d="M128 134C164 132 190 108 190 76C158 76 132 98 128 134Z" fill="#111827"/>
        <path d="M128 96C104 94 88 74 88 52C110 52 126 70 128 96Z" fill="#111827"/>
      </svg>
    `),
  },
];

export const CUSTOM_PRODUCTS: CustomProduct[] = [
  {
    id: "hydra-bottle",
    skuPrefix: "CF-HYD",
    name: "Hydra 20oz Insulated Bottle",
    category: "Drinkware",
    tagline: "Triple-wall stainless flask with swappable cap & boot zones.",
    description:
      "Vacuum-insulated 18/8 stainless steel flask engineered for crisp rotary laser etching and full-color UV branding.",
    basePriceCents: 4200,
    leadTimeDays: 3,
    studioImage: "/images/studio/product-bottle.jpg",
    printZoneMm: { width: 68, height: 112, label: "68 × 112 mm vertical cylinder" },
    safeZoneBox: { xPct: 37, yPct: 34, wPct: 26, hPct: 44 },
    shopifyVariantId: "48291034101",
    materials: [
      {
        id: "powder-matte",
        name: "Powder-Coated Matte",
        subtitle: "Micro-textured grip coat",
        deltaCents: 0,
        grainType: "powder",
        swatchHex: "#2563EB",
      },
      {
        id: "brushed-steel",
        name: "Brushed 18/8 Steel",
        subtitle: "Satin metallic grain",
        deltaCents: 600,
        grainType: "brushed",
        swatchHex: "#CBD5E1",
      },
      {
        id: "ceramic-titanium",
        name: "Ceramic-Lined Titanium",
        subtitle: "Ultra-lightweight + zero flavor transfer",
        deltaCents: 1600,
        grainType: "titanium",
        swatchHex: "#334155",
      },
    ],
    zones: [
      {
        id: "primary",
        label: "Bottle Body",
        description: "Main vacuum cylinder coating",
        swatches: [
          { id: "cobalt", name: "Studio Cobalt", hex: "#2563EB", deltaCents: 0 },
          { id: "obsidian", name: "Obsidian Ink", hex: "#111827", deltaCents: 0 },
          { id: "chalk", name: "Chalk White", hex: "#F8FAFC", deltaCents: 0 },
          { id: "amber", name: "Craft Amber", hex: "#F59E0B", deltaCents: 200, finishTag: "+$2 Limited" },
          { id: "sage", name: "Mineral Sage", hex: "#3D5A4C", deltaCents: 0 },
          { id: "terracotta", name: "Kiln Clay", hex: "#C2593F", deltaCents: 0 },
          { id: "champagne", name: "Anodized Champagne", hex: "#D6C29F", deltaCents: 400, finishTag: "+$4 Anodized" },
        ],
      },
      {
        id: "secondary",
        label: "Twist Cap",
        description: "Insulated handle & collar",
        swatches: [
          { id: "steel", name: "Brushed Steel", hex: "#CBD5E1", deltaCents: 0 },
          { id: "matte-black", name: "Matte Obsidian", hex: "#1E293B", deltaCents: 0 },
          { id: "brass", name: "Brushed Brass", hex: "#D97706", deltaCents: 400, finishTag: "+$4 Brass" },
          { id: "cobalt-cap", name: "Cobalt Ring", hex: "#1D4ED8", deltaCents: 0 },
        ],
      },
      {
        id: "accent",
        label: "Silicone Boot",
        description: "Shock-absorbing base guard",
        swatches: [
          { id: "match-slate", name: "Slate Mist", hex: "#94A3B8", deltaCents: 0 },
          { id: "boot-obsidian", name: "Obsidian Black", hex: "#0F172A", deltaCents: 0 },
          { id: "boot-amber", name: "Craft Amber", hex: "#F59E0B", deltaCents: 0 },
          { id: "boot-cobalt", name: "Cobalt Blue", hex: "#2563EB", deltaCents: 0 },
          { id: "boot-stone", name: "Warm Sand", hex: "#D6CFC2", deltaCents: 0 },
        ],
      },
    ],
    techniques: [
      { id: "none", name: "Clean Blank", shortNote: "No surface mark", deltaCents: 0 },
      {
        id: "laser-etch",
        name: "Precision Laser Etch",
        shortNote: "Reveals raw brushed 18/8 steel",
        deltaCents: 1000,
        fixedInkHex: "#E2E8F0",
      },
      {
        id: "uv-print",
        name: "UV Full-Color Print",
        shortNote: "Raised tactile cured pigment",
        deltaCents: 1400,
      },
    ],
    textInkPalette: [
      { id: "ink-white", name: "Crisp White", hex: "#FFFFFF", deltaCents: 0 },
      { id: "ink-obsidian", name: "Obsidian Black", hex: "#111827", deltaCents: 0 },
      { id: "ink-amber", name: "Craft Amber", hex: "#F59E0B", deltaCents: 0 },
      { id: "ink-cobalt", name: "Studio Cobalt", hex: "#2563EB", deltaCents: 0 },
    ],
    presets: [
      {
        id: "cobalt-studio",
        name: "Cobalt Studio",
        materialId: "powder-matte",
        zones: { primary: "cobalt", secondary: "steel", accent: "boot-obsidian" },
        text: "CUSTOMIFY",
        textLine2: "LAB 01",
        fontId: "space-grotesk",
        techniqueId: "laser-etch",
        inkHex: "#FFFFFF",
      },
      {
        id: "obsidian-brass",
        name: "Obsidian & Brass",
        materialId: "ceramic-titanium",
        zones: { primary: "obsidian", secondary: "brass", accent: "boot-amber" },
        text: "B.A.",
        fontId: "cormorant",
        techniqueId: "laser-etch",
        inkHex: "#E2E8F0",
      },
      {
        id: "sage-minimal",
        name: "Mineral Trail",
        materialId: "powder-matte",
        zones: { primary: "sage", secondary: "matte-black", accent: "boot-stone" },
        text: "NORTH",
        fontId: "jetbrains-mono",
        techniqueId: "uv-print",
        inkHex: "#FFFFFF",
      },
    ],
  },
  {
    id: "atelier-leather-pouch",
    skuPrefix: "CF-LTH",
    name: "Atelier Leather Zip Pouch",
    category: "Leather Goods",
    tagline: "Full-grain vegetable-tanned carryall with foil & blind deboss.",
    description:
      "Hand-finished leather tech and travel pouch featuring solid metal zipper tracks, waxed linen stitching, and heated brass die stamping.",
    basePriceCents: 6800,
    leadTimeDays: 4,
    studioImage: "/images/studio/product-pouch.png",
    printZoneMm: { width: 95, height: 58, label: "95 × 58 mm front hide panel" },
    safeZoneBox: { xPct: 24, yPct: 37, wPct: 52, hPct: 36 },
    shopifyVariantId: "48291034205",
    materials: [
      {
        id: "pebbled-saddle",
        name: "Pebbled Saddle Leather",
        subtitle: "Supple tumbled full-grain hide",
        deltaCents: 0,
        grainType: "pebbled",
        swatchHex: "#B57845",
      },
      {
        id: "box-calfskin",
        name: "Smooth Box Calfskin",
        subtitle: "Architectural tight grain",
        deltaCents: 1400,
        grainType: "calfskin",
        swatchHex: "#8B5A2B",
      },
      {
        id: "matte-nubuck",
        name: "Velvet Matte Nubuck",
        subtitle: "Brushed suede-like handfeel",
        deltaCents: 1000,
        grainType: "nubuck",
        swatchHex: "#6B4F3B",
      },
    ],
    zones: [
      {
        id: "primary",
        label: "Leather Hide",
        description: "Outer full-grain body",
        swatches: [
          { id: "saddle", name: "Saddle Cognac", hex: "#B87A4B", deltaCents: 0 },
          { id: "espresso", name: "Deep Espresso", hex: "#4A3228", deltaCents: 0 },
          { id: "obsidian-hide", name: "Obsidian Black", hex: "#171A21", deltaCents: 0 },
          { id: "cobalt-hide", name: "Cobalt Reserve", hex: "#1E40AF", deltaCents: 400, finishTag: "+$4 Dyed" },
          { id: "oxblood", name: "Atelier Oxblood", hex: "#6E1E2A", deltaCents: 0 },
          { id: "sandstone", name: "Sandstone Taupe", hex: "#C8B8A2", deltaCents: 0 },
        ],
      },
      {
        id: "secondary",
        label: "Zipper Hardware",
        description: "Excella teeth & pull tab",
        swatches: [
          { id: "aged-brass", name: "Antique Brass", hex: "#D97706", deltaCents: 0 },
          { id: "brushed-nickel", name: "Brushed Nickel", hex: "#CBD5E1", deltaCents: 0 },
          { id: "gunmetal", name: "PVD Gunmetal", hex: "#334155", deltaCents: 300, finishTag: "+$3 PVD" },
        ],
      },
      {
        id: "accent",
        label: "Waxed Stitch",
        description: "Saddle-stitched perimeter thread",
        swatches: [
          { id: "linen", name: "Natural Linen", hex: "#E7DFD1", deltaCents: 0 },
          { id: "tone-tan", name: "Tonal Tan", hex: "#9A6238", deltaCents: 0 },
          { id: "stitch-cobalt", name: "Studio Cobalt", hex: "#3B82F6", deltaCents: 0 },
          { id: "stitch-amber", name: "Craft Amber", hex: "#F59E0B", deltaCents: 0 },
        ],
      },
    ],
    techniques: [
      { id: "none", name: "Clean Blank", shortNote: "No hot stamp", deltaCents: 0 },
      {
        id: "blind-deboss",
        name: "Blind Deboss",
        shortNote: "Recessed heat-pressed relief",
        deltaCents: 800,
      },
      {
        id: "gold-foil",
        name: "24k Gold Foil",
        shortNote: "Metallic brass-die transfer",
        deltaCents: 1200,
        fixedInkHex: "#F5C451",
      },
      {
        id: "silver-foil",
        name: "Sterling Silver Foil",
        shortNote: "Crisp cool metallic stamp",
        deltaCents: 1200,
        fixedInkHex: "#E2E8F0",
      },
    ],
    textInkPalette: [
      { id: "foil-gold", name: "24k Gold", hex: "#F5C451", deltaCents: 0 },
      { id: "foil-silver", name: "Silver Leaf", hex: "#E2E8F0", deltaCents: 0 },
      { id: "ink-deboss", name: "Natural Burnish", hex: "#3D2616", deltaCents: 0 },
    ],
    presets: [
      {
        id: "cognac-gold",
        name: "Cognac & 24k Foil",
        materialId: "pebbled-saddle",
        zones: { primary: "saddle", secondary: "aged-brass", accent: "linen" },
        text: "M.A.",
        fontId: "cormorant",
        techniqueId: "gold-foil",
        inkHex: "#F5C451",
      },
      {
        id: "obsidian-blind",
        name: "Stealth Deboss",
        materialId: "box-calfskin",
        zones: { primary: "obsidian-hide", secondary: "gunmetal", accent: "stitch-cobalt" },
        text: "BWB",
        fontId: "space-grotesk",
        techniqueId: "blind-deboss",
        inkHex: "#0B0E14",
      },
      {
        id: "oxblood-silver",
        name: "Oxblood Atelier",
        materialId: "matte-nubuck",
        zones: { primary: "oxblood", secondary: "brushed-nickel", accent: "linen" },
        text: "Atelier",
        fontId: "caveat",
        techniqueId: "silver-foil",
        inkHex: "#E2E8F0",
      },
    ],
  },
  {
    id: "studio-heavyweight-hoodie",
    skuPrefix: "CF-FSH",
    name: "Studio 480gsm Heavyweight Hoodie",
    category: "Fashion",
    tagline: "Boxy architectural fashion silhouette with custom chest/center artwork.",
    description:
      "Cut-and-sew heavyweight cotton hoodie with double-lined structured hood, custom drawcord aglets, and chain-stitch or puff-print personalization.",
    basePriceCents: 9400,
    leadTimeDays: 5,
    studioImage: "/images/studio/product-hoodie.png",
    printZoneMm: { width: 240, height: 260, label: "240 × 260 mm chest & torso print area" },
    safeZoneBox: { xPct: 33, yPct: 31, wPct: 34, hPct: 33 },
    shopifyVariantId: "48291034312",
    materials: [
      {
        id: "loopback-480",
        name: "480gsm Loopback Terry",
        subtitle: "Crisp structured drape",
        deltaCents: 0,
        grainType: "terry",
        swatchHex: "#111827",
      },
      {
        id: "brushed-520",
        name: "520gsm Brushed Fleece",
        subtitle: "Ultra-plush winter weight",
        deltaCents: 1200,
        grainType: "fleece",
        swatchHex: "#1E293B",
      },
      {
        id: "organic-dyed",
        name: "Garment-Dyed Organic",
        subtitle: "Soft vintage enzyme wash",
        deltaCents: 1000,
        grainType: "organic",
        swatchHex: "#475569",
      },
    ],
    zones: [
      {
        id: "primary",
        label: "Body Fabric",
        description: "Main garment fleece colourway",
        swatches: [
          { id: "obsidian-fleece", name: "Obsidian Ink", hex: "#161B26", deltaCents: 0 },
          { id: "cobalt-fleece", name: "Studio Cobalt", hex: "#1D4ED8", deltaCents: 0 },
          { id: "heather-mist", name: "Slate Heather", hex: "#CBD5E1", deltaCents: 0 },
          { id: "bone-chalk", name: "Studio Bone", hex: "#EDEAE2", deltaCents: 0 },
          { id: "forest-pine", name: "Atelier Pine", hex: "#223D32", deltaCents: 0 },
          { id: "washed-amber", name: "Ochre Sun", hex: "#D97706", deltaCents: 400, finishTag: "+$4 Garment Dye" },
        ],
      },
      {
        id: "secondary",
        label: "Hood Lining & Cuffs",
        description: "Contrast rib & interior hood",
        swatches: [
          { id: "tonal-rib", name: "Tonal Dark", hex: "#0F172A", deltaCents: 0 },
          { id: "contrast-cobalt", name: "Cobalt Accent", hex: "#2563EB", deltaCents: 0 },
          { id: "contrast-cream", name: "Warm Cream", hex: "#F5F2EB", deltaCents: 0 },
          { id: "contrast-amber", name: "Amber Trim", hex: "#F59E0B", deltaCents: 0 },
        ],
      },
      {
        id: "accent",
        label: "Cord & Metal Aglets",
        description: "Woven drawcord & hardware tips",
        swatches: [
          { id: "aglet-silver", name: "Brushed Silver", hex: "#E2E8F0", deltaCents: 0 },
          { id: "aglet-amber", name: "Craft Amber", hex: "#F59E0B", deltaCents: 0 },
          { id: "aglet-cobalt", name: "Studio Cobalt", hex: "#3B82F6", deltaCents: 0 },
          { id: "aglet-obsidian", name: "Matte Black", hex: "#111827", deltaCents: 0 },
        ],
      },
    ],
    techniques: [
      { id: "none", name: "Clean Blank", shortNote: "Minimal unbranded cut", deltaCents: 0 },
      {
        id: "chain-embroidery",
        name: "Chain-Stitch Embroidery",
        shortNote: "Thick heritage looped thread",
        deltaCents: 1400,
      },
      {
        id: "puff-print",
        name: "3D Puff Screen Print",
        shortNote: "Raised matte dimensional ink",
        deltaCents: 1200,
      },
      {
        id: "woven-patch",
        name: "Satin-Stitched Crest",
        shortNote: "High-density woven appliqué",
        deltaCents: 1400,
      },
    ],
    textInkPalette: [
      { id: "thread-white", name: "Optic White", hex: "#FFFFFF", deltaCents: 0 },
      { id: "thread-amber", name: "Craft Amber", hex: "#F59E0B", deltaCents: 0 },
      { id: "thread-cobalt", name: "Studio Cobalt", hex: "#3B82F6", deltaCents: 0 },
      { id: "thread-obsidian", name: "Obsidian Ink", hex: "#111827", deltaCents: 0 },
    ],
    presets: [
      {
        id: "obsidian-chain",
        name: "Obsidian Atelier",
        materialId: "loopback-480",
        zones: { primary: "obsidian-fleece", secondary: "contrast-cobalt", accent: "aglet-amber" },
        text: "ATELIER",
        textLine2: "COLLECTION 04",
        fontId: "space-grotesk",
        techniqueId: "chain-embroidery",
        inkHex: "#FFFFFF",
      },
      {
        id: "bone-script",
        name: "Bone & Cobalt",
        materialId: "organic-dyed",
        zones: { primary: "bone-chalk", secondary: "contrast-cobalt", accent: "aglet-cobalt" },
        text: "Customify",
        fontId: "caveat",
        techniqueId: "puff-print",
        inkHex: "#2563EB",
      },
      {
        id: "pine-heritage",
        name: "Pine Heritage",
        materialId: "brushed-520",
        zones: { primary: "forest-pine", secondary: "contrast-cream", accent: "aglet-silver" },
        text: "EST. 2026",
        fontId: "cormorant",
        techniqueId: "woven-patch",
        inkHex: "#F5F2EB",
      },
    ],
  },
  {
    id: "atelier-structured-cap",
    skuPrefix: "CF-CAP",
    name: "Atelier 6-Panel Structured Cap",
    category: "Fashion",
    tagline: "Tailored fashion crown with custom visor contrast & 3D embroidery.",
    description:
      "Mid-profile 6-panel cap crafted in brushed cotton twill or Scottish waxed canvas, fitted with metal strap hardware and raised front embroidery.",
    basePriceCents: 3800,
    leadTimeDays: 3,
    studioImage: "/images/studio/product-cap.png",
    printZoneMm: { width: 110, height: 55, label: "110 × 55 mm front crown panel" },
    safeZoneBox: { xPct: 33, yPct: 26, wPct: 34, hPct: 26 },
    shopifyVariantId: "48291034409",
    materials: [
      {
        id: "brushed-twill",
        name: "Brushed Cotton Twill",
        subtitle: "10oz breathable diagonal weave",
        deltaCents: 0,
        grainType: "twill",
        swatchHex: "#1E293B",
      },
      {
        id: "scottish-waxed",
        name: "Scottish Waxed Canvas",
        subtitle: "Water-repellent heritage finish",
        deltaCents: 800,
        grainType: "waxed",
        swatchHex: "#3F4A3C",
      },
      {
        id: "wide-corduroy",
        name: "8-Wale Corduroy",
        subtitle: "Tactile ribbed fashion velvet",
        deltaCents: 600,
        grainType: "corduroy",
        swatchHex: "#6D4C3D",
      },
    ],
    zones: [
      {
        id: "primary",
        label: "Crown Panels",
        description: "6-panel structured dome",
        swatches: [
          { id: "navy-ink", name: "Obsidian Navy", hex: "#111827", deltaCents: 0 },
          { id: "cap-cobalt", name: "Studio Cobalt", hex: "#2563EB", deltaCents: 0 },
          { id: "cap-stone", name: "Oatmeal Stone", hex: "#E5E0D5", deltaCents: 0 },
          { id: "cap-forest", name: "British Racing", hex: "#1F3B2E", deltaCents: 0 },
          { id: "cap-espresso", name: "Roast Umber", hex: "#4E3629", deltaCents: 0 },
        ],
      },
      {
        id: "secondary",
        label: "Visor Brim",
        description: "Pre-curved brim & undervisor",
        swatches: [
          { id: "brim-navy", name: "Obsidian Navy", hex: "#0F172A", deltaCents: 0 },
          { id: "brim-amber", name: "Craft Amber", hex: "#D97706", deltaCents: 0 },
          { id: "brim-suede", name: "Saddle Tan", hex: "#A46B3E", deltaCents: 300, finishTag: "+$3 Suede Brim" },
          { id: "brim-cobalt", name: "Studio Cobalt", hex: "#1D4ED8", deltaCents: 0 },
          { id: "brim-stone", name: "Oatmeal Stone", hex: "#D6CFC2", deltaCents: 0 },
        ],
      },
      {
        id: "accent",
        label: "Eyelets & Top Button",
        description: "Stitched grommets & crown button",
        swatches: [
          { id: "eyelets-white", name: "Crisp White", hex: "#F8FAFC", deltaCents: 0 },
          { id: "eyelets-amber", name: "Craft Amber", hex: "#F59E0B", deltaCents: 0 },
          { id: "eyelets-cobalt", name: "Studio Cobalt", hex: "#3B82F6", deltaCents: 0 },
          { id: "eyelets-tonal", name: "Matte Charcoal", hex: "#334155", deltaCents: 0 },
        ],
      },
    ],
    techniques: [
      { id: "none", name: "Clean Blank", shortNote: "Unmarked crown", deltaCents: 0 },
      {
        id: "raised-embroidery",
        name: "3D Raised Embroidery",
        shortNote: "High-loft foam-backed stitch",
        deltaCents: 1000,
      },
      {
        id: "chain-embroidery",
        name: "Chain-Stitch Script",
        shortNote: "Vintage varsity loop stitch",
        deltaCents: 1200,
      },
      {
        id: "woven-patch",
        name: "Merrowed Crest Patch",
        shortNote: "Stitched perimeter badge",
        deltaCents: 1000,
      },
    ],
    textInkPalette: [
      { id: "cap-ink-white", name: "Ivory Thread", hex: "#FFFFFF", deltaCents: 0 },
      { id: "cap-ink-amber", name: "Craft Amber", hex: "#F59E0B", deltaCents: 0 },
      { id: "cap-ink-cobalt", name: "Cobalt Blue", hex: "#3B82F6", deltaCents: 0 },
      { id: "cap-ink-black", name: "Jet Black", hex: "#111827", deltaCents: 0 },
    ],
    presets: [
      {
        id: "cobalt-amber-cap",
        name: "Varsity Studio",
        materialId: "brushed-twill",
        zones: { primary: "cap-cobalt", secondary: "brim-navy", accent: "eyelets-amber" },
        text: "STUDIO",
        fontId: "space-grotesk",
        techniqueId: "raised-embroidery",
        inkHex: "#FFFFFF",
      },
      {
        id: "stone-suede-cap",
        name: "Stone & Suede",
        materialId: "wide-corduroy",
        zones: { primary: "cap-stone", secondary: "brim-suede", accent: "eyelets-tonal" },
        text: "Bola",
        fontId: "caveat",
        techniqueId: "chain-embroidery",
        inkHex: "#111827",
      },
      {
        id: "waxed-forest",
        name: "Field Cap",
        materialId: "scottish-waxed",
        zones: { primary: "cap-forest", secondary: "brim-navy", accent: "eyelets-amber" },
        text: "01",
        fontId: "jetbrains-mono",
        techniqueId: "woven-patch",
        inkHex: "#F59E0B",
      },
    ],
  },
  {
    id: "carryall-canvas-tote",
    skuPrefix: "CF-TOT",
    name: "Carryall 16oz Weekender Tote",
    category: "Carry",
    tagline: "Heavyweight cotton duck architecture with leather base & webbing.",
    description:
      "Oversized daily studio tote with a 16-inch padded laptop sleeve, box-stitched cotton webbing handles, and customizable front panel.",
    basePriceCents: 5800,
    leadTimeDays: 4,
    studioImage: "/images/studio/product-tote.png",
    printZoneMm: { width: 190, height: 180, label: "190 × 180 mm center canvas face" },
    safeZoneBox: { xPct: 30, yPct: 40, wPct: 40, hPct: 34 },
    shopifyVariantId: "48291034522",
    materials: [
      {
        id: "cotton-duck-16",
        name: "16oz Natural Cotton Duck",
        subtitle: "Unbleached raw loom weave",
        deltaCents: 0,
        grainType: "duck",
        swatchHex: "#EAE4D7",
      },
      {
        id: "waxed-canvas",
        name: "Weatherproof Waxed Canvas",
        subtitle: "Patina-ready rain shield",
        deltaCents: 1400,
        grainType: "waxed",
        swatchHex: "#556052",
      },
      {
        id: "ballistic-nylon",
        name: "1680D Ballistic Nylon",
        subtitle: "Abrasion-proof tech weave",
        deltaCents: 1000,
        grainType: "nylon",
        swatchHex: "#1E293B",
      },
    ],
    zones: [
      {
        id: "primary",
        label: "Canvas Body",
        description: "Primary exterior weave",
        swatches: [
          { id: "ecru", name: "Raw Ecru", hex: "#EFECE4", deltaCents: 0 },
          { id: "tote-cobalt", name: "Studio Cobalt", hex: "#1D4ED8", deltaCents: 0 },
          { id: "tote-obsidian", name: "Obsidian Ink", hex: "#161B26", deltaCents: 0 },
          { id: "tote-olive", name: "Field Olive", hex: "#4E5B46", deltaCents: 0 },
          { id: "tote-amber", name: "Ochre Canvas", hex: "#D97706", deltaCents: 0 },
        ],
      },
      {
        id: "secondary",
        label: "Webbing Straps",
        description: "Box-stitched shoulder handles",
        swatches: [
          { id: "strap-obsidian", name: "Obsidian Web", hex: "#111827", deltaCents: 0 },
          { id: "strap-cobalt", name: "Cobalt Web", hex: "#2563EB", deltaCents: 0 },
          { id: "strap-amber", name: "Amber Web", hex: "#F59E0B", deltaCents: 0 },
          { id: "strap-saddle", name: "Saddle Leather", hex: "#9E633A", deltaCents: 600, finishTag: "+$6 Leather" },
        ],
      },
      {
        id: "accent",
        label: "Base Gusset",
        description: "Reinforced bottom boot",
        swatches: [
          { id: "base-saddle", name: "Saddle Tan", hex: "#A86D43", deltaCents: 0 },
          { id: "base-obsidian", name: "Obsidian Ink", hex: "#111827", deltaCents: 0 },
          { id: "base-cobalt", name: "Studio Cobalt", hex: "#1D4ED8", deltaCents: 0 },
          { id: "base-clay", name: "Kiln Terracotta", hex: "#B5513A", deltaCents: 0 },
        ],
      },
    ],
    techniques: [
      { id: "none", name: "Clean Blank", shortNote: "Pure hardware & weave", deltaCents: 0 },
      {
        id: "chain-embroidery",
        name: "Chain-Stitch Embroidery",
        shortNote: "Tactile dense stitch work",
        deltaCents: 1400,
      },
      {
        id: "uv-print",
        name: "Archival Screen Print",
        shortNote: "Crisp graphic water-based ink",
        deltaCents: 1000,
      },
      {
        id: "leather-patch",
        name: "Debossed Leather Patch",
        shortNote: "Stitched hide badge + imprint",
        deltaCents: 1600,
      },
    ],
    textInkPalette: [
      { id: "tote-ink-black", name: "Obsidian Ink", hex: "#111827", deltaCents: 0 },
      { id: "tote-ink-cobalt", name: "Studio Cobalt", hex: "#2563EB", deltaCents: 0 },
      { id: "tote-ink-white", name: "Optic White", hex: "#FFFFFF", deltaCents: 0 },
      { id: "tote-ink-amber", name: "Craft Amber", hex: "#F59E0B", deltaCents: 0 },
    ],
    presets: [
      {
        id: "architect-tote",
        name: "Studio Architect",
        materialId: "cotton-duck-16",
        zones: { primary: "ecru", secondary: "strap-obsidian", accent: "base-saddle" },
        text: "ATELIER",
        textLine2: "WORKSHOP",
        fontId: "space-grotesk",
        techniqueId: "chain-embroidery",
        inkHex: "#2563EB",
      },
      {
        id: "cobalt-carry",
        name: "Cobalt Transit",
        materialId: "ballistic-nylon",
        zones: { primary: "tote-cobalt", secondary: "strap-obsidian", accent: "base-obsidian" },
        text: "CARGO-09",
        fontId: "jetbrains-mono",
        techniqueId: "uv-print",
        inkHex: "#FFFFFF",
      },
      {
        id: "waxed-leather",
        name: "Field Weekender",
        materialId: "waxed-canvas",
        zones: { primary: "tote-olive", secondary: "strap-saddle", accent: "base-saddle" },
        text: "B.A.",
        fontId: "cormorant",
        techniqueId: "leather-patch",
        inkHex: "#F5C451",
      },
    ],
  },
];

export function getProductById(id?: string | null): CustomProduct {
  return CUSTOM_PRODUCTS.find((p) => p.id === id) ?? CUSTOM_PRODUCTS[0];
}
