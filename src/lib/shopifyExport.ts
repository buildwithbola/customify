import { CustomProduct } from "@/data/catalog";
import { CustomDesignState, parseBatchNames, PriceBreakdown } from "./pricingEngine";

export interface CartBagItem {
  id: string;
  proofId: string;
  productId: CustomProduct["id"];
  productName: string;
  materialName: string;
  zoneSummary: string;
  techniqueName: string;
  previewThumbDataUrl: string | null;
  state: CustomDesignState;
  price: PriceBreakdown;
  addedAt: number;
}

export function buildShopifyCartAddPayload(
  product: CustomProduct,
  state: CustomDesignState,
  price: PriceBreakdown,
  proofId: string
) {
  const mat =
    product.materials.find((m) => m.id === state.materialId) ?? product.materials[0];
  const tech =
    product.techniques.find((t) => t.id === state.techniqueId) ?? product.techniques[0];
  const zonesObj: Record<string, string> = {};
  for (const z of product.zones) {
    const sw = z.swatches.find((s) => s.id === state.zones[z.id]) ?? z.swatches[0];
    zonesObj[z.label] = `${sw.name} (${sw.hex})`;
  }
  const batchNames = state.batchEnabled ? parseBatchNames(state.batchNamesRaw) : [];

  return {
    items: [
      {
        id: Number(product.shopifyVariantId),
        quantity: price.effectiveQuantity,
        properties: {
          _custom_proof_id: proofId,
          _custom_material: mat.name,
          _custom_zones: JSON.stringify(zonesObj),
          _custom_text: state.text || "None",
          _custom_text_line_2: state.textLine2 || "None",
          _custom_font: state.fontId,
          _custom_technique: tech.name,
          _custom_artwork: state.artworkName
            ? `${state.artworkName} (${state.artworkMode})`
            : "None",
          _custom_maker_note: state.makerNote || "Standard",
          _custom_unit_price: `$${(price.unitPriceCents / 100).toFixed(2)}`,
          _custom_bulk_discount:
            price.discountPercent > 0 ? `${price.discountPercent}%` : "0%",
          ...(batchNames.length > 0
            ? { _custom_batch_roster: batchNames.join(", ") }
            : {}),
        },
      },
    ],
  };
}

export function generateShopifyLiquidSection(): string {
  return `{% comment %}
  Customify — Native Product Personalization Studio Section (Shopify OS 2.0)
  Zero monthly app fees · Native /cart/add.js line-item properties · bwb-* isolated styles
{% endcomment %}

<section id="bwb-customify-{{ section.id }}" class="bwb-customify-shell" data-product-handle="{{ product.handle }}">
  <div class="bwb-customify-grid">
    <div class="bwb-customify-stage">
      <div class="bwb-customify-badge">{{ section.settings.studio_badge }}</div>
      <img
        src="{{ product.featured_image | image_url: width: 1200 }}"
        alt="{{ product.title | escape }}"
        loading="lazy"
        width="1200"
        height="1200"
      />
      <div id="bwb-live-overlay-{{ section.id }}" class="bwb-customify-overlay"></div>
    </div>

    <div class="bwb-customify-controls">
      <h2 class="bwb-customify-title">{{ product.title }}</h2>
      <p class="bwb-customify-price" data-base-cents="{{ product.selected_or_first_available_variant.price }}">
        {{ product.selected_or_first_available_variant.price | money }}
      </p>

      <label class="bwb-field-label" for="bwb-text-{{ section.id }}">Custom Inscription</label>
      <input
        id="bwb-text-{{ section.id }}"
        type="text"
        maxlength="24"
        placeholder="Add monogram or name..."
      />

      <label class="bwb-field-label" for="bwb-note-{{ section.id }}">Maker Reference Note</label>
      <textarea id="bwb-note-{{ section.id }}" rows="2" placeholder="Optional placement instructions"></textarea>

      <button
        type="button"
        class="bwb-add-custom-btn"
        data-variant-id="{{ product.selected_or_first_available_variant.id }}"
      >
        {{ section.settings.cta_label }}
      </button>
    </div>
  </div>
</section>

<style>
  .bwb-customify-shell { padding: 2.5rem 1.25rem; max-width: 1200px; margin: 0 auto; }
  .bwb-customify-grid { display: grid; gap: 2rem; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
  .bwb-customify-stage { position: relative; border: 1px solid #E2E8F0; border-radius: 1.25rem; background: #F9FAFB; overflow: hidden; }
  .bwb-customify-badge { position: absolute; top: 1rem; left: 1rem; background: #111827; color: #F9FAFB; font-size: 0.75rem; padding: 0.25rem 0.65rem; border-radius: 999px; }
  .bwb-add-custom-btn { width: 100%; background: {{ section.settings.accent_color }}; color: #FFFFFF; font-weight: 600; padding: 0.9rem 1.25rem; border-radius: 0.75rem; border: none; cursor: pointer; }
</style>

<script>
  (() => {
    const root = document.getElementById("bwb-customify-{{ section.id }}");
    if (!root) return;
    const input = root.querySelector("#bwb-text-{{ section.id }}");
    const overlay = root.querySelector("#bwb-live-overlay-{{ section.id }}");
    const note = root.querySelector("#bwb-note-{{ section.id }}");
    const btn = root.querySelector(".bwb-add-custom-btn");

    input?.addEventListener("input", () => {
      if (overlay) overlay.textContent = input.value;
    });

    btn?.addEventListener("click", async () => {
      const variantId = Number(btn.getAttribute("data-variant-id"));
      await fetch("/cart/add.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{
            id: variantId,
            quantity: 1,
            properties: {
              _custom_text: input?.value || "None",
              _custom_maker_note: note?.value || "Standard"
            }
          }]
        })
      });
      window.location.href = "/cart";
    });
  })();
</script>

{% schema %}
{
  "name": "Customify Studio",
  "settings": [
    { "type": "text", "id": "studio_badge", "label": "Studio Badge", "default": "Live Preview" },
    { "type": "text", "id": "cta_label", "label": "Button Label", "default": "Add Custom Build to Bag" },
    { "type": "color", "id": "accent_color", "label": "Primary Accent", "default": "#2563EB" }
  ],
  "presets": [{ "name": "Customify Studio" }]
}
{% endschema %}
`;
}

export function generateMetaobjectJson(product: CustomProduct): string {
  return JSON.stringify(
    {
      type: "customify_studio_product",
      handle: product.id,
      fields: {
        sku_prefix: product.skuPrefix,
        title: product.name,
        category: product.category,
        base_price_cents: product.basePriceCents,
        print_zone_mm: product.printZoneMm,
        materials: product.materials.map((m) => ({
          id: m.id,
          name: m.name,
          delta_cents: m.deltaCents,
        })),
        zones: product.zones.map((z) => ({
          id: z.id,
          label: z.label,
          swatches: z.swatches.map((s) => ({
            id: s.id,
            name: s.name,
            hex: s.hex,
            delta_cents: s.deltaCents,
          })),
        })),
        techniques: product.techniques,
      },
    },
    null,
    2
  );
}
