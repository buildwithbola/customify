import { CustomProduct, ZoneId } from "@/data/catalog";

export interface CustomDesignState {
  productId: CustomProduct["id"];
  materialId: string;
  zones: Record<ZoneId, string>;
  text: string;
  textLine2: string;
  fontId: "space-grotesk" | "cormorant" | "caveat" | "jetbrains-mono";
  techniqueId: string;
  inkHex: string;
  textSize: number;
  textX: number; // percentage inside safe zone (0-100)
  textY: number; // percentage inside safe zone (0-100)
  textRotation: number; // -25 to 25 deg
  artworkDataUrl: string | null;
  artworkRawDataUrl: string | null;
  artworkName: string | null;
  artworkNaturalW: number;
  artworkNaturalH: number;
  artworkMode: "on-product" | "reference-only";
  artworkRemoveBg: boolean;
  artworkStencil: boolean;
  artworkScale: number; // 0.25 to 1.0 of safe zone width
  artworkX: number; // percentage inside safe zone (0-100)
  artworkY: number; // percentage inside safe zone (0-100)
  artworkRotation: number; // -30 to 30 deg
  makerNote: string;
  batchEnabled: boolean;
  batchNamesRaw: string;
  quantity: number;
  rushProduction: boolean;
}

export interface PriceLineItem {
  id: string;
  label: string;
  detail: string;
  amountCents: number;
}

export interface PriceBreakdown {
  items: PriceLineItem[];
  unitPriceCents: number;
  effectiveQuantity: number;
  discountPercent: number;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
}

export function parseBatchNames(raw: string): string[] {
  return raw
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function formatMoney(cents: number): string {
  const neg = cents < 0;
  const abs = Math.abs(cents) / 100;
  return `${neg ? "-" : ""}$${abs.toFixed(2)}`;
}

export function calculatePrice(
  product: CustomProduct,
  state: CustomDesignState
): PriceBreakdown {
  const items: PriceLineItem[] = [
    {
      id: "base",
      label: product.name,
      detail: `${product.category} base chassis`,
      amountCents: product.basePriceCents,
    },
  ];

  const material =
    product.materials.find((m) => m.id === state.materialId) ?? product.materials[0];
  if (material.deltaCents !== 0) {
    items.push({
      id: "material",
      label: "Material upgrade",
      detail: material.name,
      amountCents: material.deltaCents,
    });
  }

  for (const zone of product.zones) {
    const selectedId = state.zones[zone.id];
    const swatch =
      zone.swatches.find((s) => s.id === selectedId) ?? zone.swatches[0];
    if (swatch.deltaCents !== 0) {
      items.push({
        id: `zone-${zone.id}`,
        label: `${zone.label} finish`,
        detail: swatch.name,
        amountCents: swatch.deltaCents,
      });
    }
  }

  const technique =
    product.techniques.find((t) => t.id === state.techniqueId) ??
    product.techniques[0];
  const hasText = state.text.trim().length > 0 || state.textLine2.trim().length > 0;
  const hasArtworkOnProduct =
    Boolean(state.artworkDataUrl) && state.artworkMode === "on-product";

  if ((hasText || hasArtworkOnProduct) && technique.deltaCents !== 0) {
    items.push({
      id: "technique",
      label: technique.name,
      detail: hasText && hasArtworkOnProduct ? "Text + emblem pass" : "Single pass",
      amountCents: technique.deltaCents,
    });
  }

  if (state.textLine2.trim().length > 0 && technique.id !== "none") {
    items.push({
      id: "line2",
      label: "Second text line",
      detail: "Dual-line typesetting",
      amountCents: 400,
    });
  }

  if (state.artworkRawDataUrl || state.artworkDataUrl) {
    items.push({
      id: "artwork",
      label:
        state.artworkMode === "on-product"
          ? "Artwork digitizing"
          : "Maker reference brief",
      detail: state.artworkName || "Custom file prep",
      amountCents: 800,
    });
  }

  if (state.rushProduction) {
    items.push({
      id: "rush",
      label: "48h Priority Craft",
      detail: "Expedited studio queue",
      amountCents: 1500,
    });
  }

  const unitPriceCents = items.reduce((sum, item) => sum + item.amountCents, 0);
  const batchNames = state.batchEnabled ? parseBatchNames(state.batchNamesRaw) : [];
  const effectiveQuantity = state.batchEnabled
    ? Math.max(1, batchNames.length || state.quantity)
    : Math.max(1, state.quantity);

  let discountPercent = 0;
  if (effectiveQuantity >= 10) {
    discountPercent = 15;
  } else if (effectiveQuantity >= 5) {
    discountPercent = 10;
  }

  const subtotalCents = unitPriceCents * effectiveQuantity;
  const discountCents = Math.round((subtotalCents * discountPercent) / 100);
  const totalCents = subtotalCents - discountCents;

  return {
    items,
    unitPriceCents,
    effectiveQuantity,
    discountPercent,
    subtotalCents,
    discountCents,
    totalCents,
  };
}
