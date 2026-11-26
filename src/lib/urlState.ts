import { CustomProduct, FontChoiceId, getProductById, ProductId } from "@/data/catalog";
import { CustomDesignState } from "./pricingEngine";

export function createDefaultState(product: CustomProduct): CustomDesignState {
  const firstPreset = product.presets[0];
  return {
    productId: product.id,
    materialId: firstPreset?.materialId ?? product.materials[0].id,
    zones: {
      primary: firstPreset?.zones.primary ?? product.zones[0].swatches[0].id,
      secondary: firstPreset?.zones.secondary ?? product.zones[1].swatches[0].id,
      accent: firstPreset?.zones.accent ?? product.zones[2].swatches[0].id,
    },
    text: firstPreset?.text ?? "CUSTOMIFY",
    textLine2: firstPreset?.textLine2 ?? "",
    fontId: firstPreset?.fontId ?? "space-grotesk",
    techniqueId: firstPreset?.techniqueId ?? product.techniques[1]?.id ?? "none",
    inkHex: firstPreset?.inkHex ?? product.textInkPalette[0].hex,
    textSize: 22,
    textX: 50,
    textY: 68,
    textRotation: 0,
    artworkDataUrl: null,
    artworkRawDataUrl: null,
    artworkName: null,
    artworkNaturalW: 0,
    artworkNaturalH: 0,
    artworkMode: "on-product",
    artworkRemoveBg: true,
    artworkStencil: false,
    artworkScale: 0.34,
    artworkX: 50,
    artworkY: 28,
    artworkRotation: 0,
    makerNote: "",
    batchEnabled: false,
    batchNamesRaw: "",
    quantity: 1,
    rushProduction: false,
  };
}

export function encodeDesignToQuery(state: CustomDesignState): string {
  const params = new URLSearchParams();
  params.set("product", state.productId);
  params.set("m", state.materialId);
  params.set("z1", state.zones.primary);
  params.set("z2", state.zones.secondary);
  params.set("z3", state.zones.accent);
  if (state.text) params.set("t", state.text.slice(0, 28));
  if (state.textLine2) params.set("t2", state.textLine2.slice(0, 28));
  params.set("f", state.fontId);
  params.set("tech", state.techniqueId);
  params.set("ink", state.inkHex);
  if (state.rushProduction) params.set("rush", "1");
  return params.toString();
}

export function decodeDesignFromParams(params: URLSearchParams): CustomDesignState {
  const productId = params.get("product") as ProductId | null;
  const product = getProductById(productId);
  const base = createDefaultState(product);

  const m = params.get("m");
  if (m && product.materials.some((mat) => mat.id === m)) {
    base.materialId = m;
  }

  const z1 = params.get("z1");
  if (z1 && product.zones[0].swatches.some((s) => s.id === z1)) base.zones.primary = z1;
  const z2 = params.get("z2");
  if (z2 && product.zones[1].swatches.some((s) => s.id === z2)) base.zones.secondary = z2;
  const z3 = params.get("z3");
  if (z3 && product.zones[2].swatches.some((s) => s.id === z3)) base.zones.accent = z3;

  const t = params.get("t");
  if (t !== null) base.text = t.slice(0, 24);
  const t2 = params.get("t2");
  if (t2 !== null) base.textLine2 = t2.slice(0, 24);

  const f = params.get("f") as FontChoiceId | null;
  if (f && ["space-grotesk", "cormorant", "caveat", "jetbrains-mono"].includes(f)) {
    base.fontId = f;
  }

  const tech = params.get("tech");
  if (tech && product.techniques.some((x) => x.id === tech)) {
    base.techniqueId = tech;
  }

  const ink = params.get("ink");
  if (ink && /^#[0-9a-fA-F]{6}$/.test(ink)) {
    base.inkHex = ink;
  }

  if (params.get("rush") === "1") base.rushProduction = true;
  return base;
}
