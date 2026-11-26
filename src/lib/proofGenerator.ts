import { CustomProduct } from "@/data/catalog";
import { CustomDesignState, formatMoney, PriceBreakdown } from "./pricingEngine";

export function generateProofId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "CF-";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function captureCanvasThumbnail(
  canvasEl: HTMLCanvasElement | null,
  size = 320
): string | null {
  if (!canvasEl) return null;
  try {
    const out = document.createElement("canvas");
    out.width = size;
    out.height = size;
    const ctx = out.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(canvasEl, 0, 0, size, size);
    return out.toDataURL("image/png");
  } catch {
    return null;
  }
}

export async function downloadProductionProofPng(options: {
  product: CustomProduct;
  state: CustomDesignState;
  price: PriceBreakdown;
  canvasEl: HTMLCanvasElement | null;
  dpiLabel: string;
}): Promise<string> {
  const { product, state, price, canvasEl, dpiLabel } = options;
  const proofId = generateProofId();
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");
  if (!ctx) return proofId;

  ctx.fillStyle = "#F9FAFB";
  ctx.fillRect(0, 0, 1200, 760);

  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, 1200, 88);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 28px 'Space Grotesk', sans-serif";
  ctx.fillText("Customify", 44, 54);
  ctx.fillStyle = "#3B82F6";
  ctx.fillText("Production Spec Proof", 190, 54);

  ctx.fillStyle = "#F59E0B";
  ctx.font = "600 16px 'JetBrains Mono', monospace";
  ctx.textAlign = "right";
  ctx.fillText(`PROOF ID: ${proofId}`, 1156, 52);
  ctx.textAlign = "left";

  // Left preview card
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(44, 124, 520, 580, 20);
  ctx.fill();
  ctx.stroke();

  if (canvasEl) {
    ctx.drawImage(canvasEl, 64, 144, 480, 480);
  }

  ctx.fillStyle = "#475569";
  ctx.font = "500 14px 'JetBrains Mono', monospace";
  ctx.fillText(`PRINT AREA: ${product.printZoneMm.label}`, 68, 668);

  // Right spec card
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(596, 124, 560, 580, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#111827";
  ctx.font = "700 28px 'Space Grotesk', sans-serif";
  ctx.fillText(product.name, 632, 178);

  const mat =
    product.materials.find((m) => m.id === state.materialId) ?? product.materials[0];
  const tech =
    product.techniques.find((t) => t.id === state.techniqueId) ?? product.techniques[0];

  const rows: Array<[string, string, string?]> = [
    ["Material", mat.name],
    ...product.zones.map((z): [string, string, string?] => {
      const sw = z.swatches.find((s) => s.id === state.zones[z.id]) ?? z.swatches[0];
      return [z.label, `${sw.name} (${sw.hex})`, sw.hex];
    }),
    ["Custom Text", state.text ? `${state.text}${state.textLine2 ? ` / ${state.textLine2}` : ""}` : "None"],
    ["Technique", tech.name],
    ["Reference Art", state.artworkName ? `${state.artworkName} (${dpiLabel})` : "None"],
    ["Coordinates", `Text (${state.textX}%, ${state.textY}%) · Art (${state.artworkX}%, ${state.artworkY}%)`],
    ["Maker Note", state.makerNote ? state.makerNote.slice(0, 48) : "Standard studio tolerances"],
  ];

  let y = 230;
  for (const [k, v, swatchHex] of rows) {
    ctx.fillStyle = "#64748B";
    ctx.font = "600 13px 'JetBrains Mono', monospace";
    ctx.fillText(k.toUpperCase(), 632, y);

    if (swatchHex) {
      ctx.fillStyle = swatchHex;
      ctx.beginPath();
      ctx.arc(822, y - 5, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.fillStyle = "#111827";
    ctx.font = "600 16px 'Inter', sans-serif";
    ctx.fillText(v, swatchHex ? 840 : 815, y);

    ctx.strokeStyle = "#F1F5F9";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(632, y + 14);
    ctx.lineTo(1120, y + 14);
    ctx.stroke();
    y += 42;
  }

  ctx.fillStyle = "#EFF6FF";
  ctx.beginPath();
  ctx.roundRect(632, 608, 488, 68, 14);
  ctx.fill();

  ctx.fillStyle = "#1E3A8A";
  ctx.font = "600 15px 'Inter', sans-serif";
  ctx.fillText(`Total (${price.effectiveQuantity} unit${price.effectiveQuantity > 1 ? "s" : ""})`, 656, 648);

  ctx.fillStyle = "#2563EB";
  ctx.font = "700 26px 'Space Grotesk', sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(formatMoney(price.totalCents), 1096, 650);
  ctx.textAlign = "left";

  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `customify-proof-${product.id}-${proofId.toLowerCase()}.png`;
  link.click();

  return proofId;
}
