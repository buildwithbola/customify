import { CustomProduct, FontChoiceId, TEXT_FONTS } from "@/data/catalog";
import { CustomDesignState } from "./pricingEngine";

interface CachedPair {
  size: number;
  bgPixels: Uint8ClampedArray;
  fgPixels: Uint8ClampedArray;
}

const pairCache = new Map<string, CachedPair>();
const imgCache = new Map<string, HTMLImageElement>();

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0");
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function loadImageCached(src: string): Promise<HTMLImageElement> {
  const hit = imgCache.get(src);
  if (hit && hit.complete && hit.naturalWidth > 0) {
    return Promise.resolve(hit);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgCache.set(src, img);
      resolve(img);
    };
    img.onerror = reject;
    img.src = src;
  });
}

function getCutoutSrc(studioImage: string): string {
  return studioImage.replace(/\.jpg$/i, "-fg.png");
}

async function getCachedPair(studioImage: string, size = 760): Promise<CachedPair> {
  const key = `${studioImage}@${size}`;
  const existing = pairCache.get(key);
  if (existing) return existing;

  const [bgImg, fgImg] = await Promise.all([
    loadImageCached(studioImage),
    loadImageCached(getCutoutSrc(studioImage)),
  ]);

  const bgCanvas = document.createElement("canvas");
  bgCanvas.width = size;
  bgCanvas.height = size;
  const bgCtx = bgCanvas.getContext("2d", { willReadFrequently: true });

  const fgCanvas = document.createElement("canvas");
  fgCanvas.width = size;
  fgCanvas.height = size;
  const fgCtx = fgCanvas.getContext("2d", { willReadFrequently: true });

  if (!bgCtx || !fgCtx) {
    throw new Error("2D context unavailable");
  }

  bgCtx.drawImage(bgImg, 0, 0, size, size);
  fgCtx.drawImage(fgImg, 0, 0, size, size);

  const pair: CachedPair = {
    size,
    bgPixels: bgCtx.getImageData(0, 0, size, size).data,
    fgPixels: fgCtx.getImageData(0, 0, size, size).data,
  };
  pairCache.set(key, pair);
  return pair;
}

function resolveZoneHex(
  product: CustomProduct,
  yNorm: number,
  xNorm: number,
  pHex: [number, number, number],
  sHex: [number, number, number],
  aHex: [number, number, number]
): { rgb: [number, number, number]; strength: number } {
  switch (product.id) {
    case "hydra-bottle":
      if (yNorm < 0.255) {
        return { rgb: sHex, strength: 0.72 };
      }
      if (yNorm > 0.805) {
        return { rgb: aHex, strength: 0.92 };
      }
      return { rgb: pHex, strength: 0.95 };

    case "atelier-leather-pouch":
      if (yNorm < 0.275) {
        return { rgb: sHex, strength: 0.68 };
      }
      return { rgb: pHex, strength: 0.92 };

    case "atelier-structured-cap": {
      const capSeamY = 0.565 + 0.14 * Math.pow(Math.max(0, 0.44 - xNorm) / 0.34, 1.5);
      if (yNorm >= capSeamY) {
        return { rgb: sHex, strength: 0.92 };
      }
      return { rgb: pHex, strength: 0.92 };
    }

    case "carryall-canvas-tote":
      if (yNorm < 0.355) {
        return { rgb: sHex, strength: 0.86 };
      }
      if (yNorm > 0.815) {
        return { rgb: aHex, strength: 0.88 };
      }
      return { rgb: pHex, strength: 0.9 };

    case "studio-heavyweight-hoodie":
    default:
      if (yNorm > 0.86 && xNorm > 0.31 && xNorm < 0.69) {
        return { rgb: sHex, strength: 0.85 };
      }
      return { rgb: pHex, strength: 0.95 };
  }
}

export async function renderPodMockupToCanvas(
  canvas: HTMLCanvasElement,
  product: CustomProduct,
  state: CustomDesignState,
  options?: {
    size?: number;
    showSafeZone?: boolean;
    warmLight?: boolean;
  }
): Promise<void> {
  const size = options?.size ?? 760;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const pair = await getCachedPair(product.studioImage, size);
  const pSwatch =
    product.zones[0].swatches.find((s) => s.id === state.zones.primary) ??
    product.zones[0].swatches[0];
  const sSwatch =
    product.zones[1].swatches.find((s) => s.id === state.zones.secondary) ??
    product.zones[1].swatches[0];
  const aSwatch =
    product.zones[2].swatches.find((s) => s.id === state.zones.accent) ??
    product.zones[2].swatches[0];

  const pRgb = hexToRgb(pSwatch.hex);
  const sRgb = hexToRgb(sSwatch.hex);
  const aRgb = hexToRgb(aSwatch.hex);

  const out = ctx.createImageData(size, size);
  const dst = out.data;
  const bg = pair.bgPixels;
  const fg = pair.fgPixels;

  for (let y = 0; y < size; y++) {
    const yNorm = y / size;
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const p = idx * 4;
      const bgR = bg[p];
      const bgG = bg[p + 1];
      const bgB = bg[p + 2];

      const alpha = fg[p + 3] / 255;
      if (alpha <= 0.01) {
        if (options?.warmLight) {
          dst[p] = Math.min(255, bgR + 4);
          dst[p + 1] = bgG;
          dst[p + 2] = Math.max(0, bgB - 8);
        } else {
          dst[p] = bgR;
          dst[p + 1] = bgG;
          dst[p + 2] = bgB;
        }
        dst[p + 3] = 255;
        continue;
      }

      const xNorm = x / size;
      const { rgb, strength } = resolveZoneHex(product, yNorm, xNorm, pRgb, sRgb, aRgb);

      // Trim any residual lower shadow bleeding outside tote/bottle footprint
      if (
        (product.id === "carryall-canvas-tote" && (xNorm < 0.2 || xNorm > 0.8)) ||
        (product.id === "atelier-structured-cap" && yNorm > 0.83)
      ) {
        dst[p] = bgR;
        dst[p + 1] = bgG;
        dst[p + 2] = bgB;
        dst[p + 3] = 255;
        continue;
      }

      const r = fg[p];
      const g = fg[p + 1];
      const b = fg[p + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 224;
      const shaded = Math.min(1.12, Math.max(0.16, lum));
      const targetLum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
      const lift = targetLum < 0.18 ? 10 * (1 - shaded) : 0;

      const dyedR = Math.min(255, rgb[0] * shaded + lift);
      const dyedG = Math.min(255, rgb[1] * shaded + lift);
      const dyedB = Math.min(255, rgb[2] * shaded + lift);
      const spec = lum > 0.98 ? (lum - 0.98) * 180 : 0;

      const finalR = Math.min(255, r * (1 - strength) + dyedR * strength + spec);
      const finalG = Math.min(255, g * (1 - strength) + dyedG * strength + spec);
      const finalB = Math.min(255, b * (1 - strength) + dyedB * strength + spec);

      dst[p] = Math.round(bgR * (1 - alpha) + finalR * alpha);
      dst[p + 1] = Math.round(bgG * (1 - alpha) + finalG * alpha);
      dst[p + 2] = Math.round(bgB * (1 - alpha) + finalB * alpha);
      dst[p + 3] = 255;
    }
  }

  ctx.putImageData(out, 0, 0);

  const safeX = (product.safeZoneBox.xPct / 100) * size;
  const safeY = (product.safeZoneBox.yPct / 100) * size;
  const safeW = (product.safeZoneBox.wPct / 100) * size;
  const safeH = (product.safeZoneBox.hPct / 100) * size;

  if (options?.showSafeZone) {
    ctx.save();
    ctx.strokeStyle = "rgba(37, 99, 235, 0.55)";
    ctx.lineWidth = Math.max(1.5, size * 0.0022);
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(safeX, safeY, safeW, safeH);
    ctx.restore();
  }

  const technique =
    product.techniques.find((t) => t.id === state.techniqueId) ?? product.techniques[0];
  if (technique.id === "none") return;

  const fontChoice =
    TEXT_FONTS.find((f) => f.id === (state.fontId as FontChoiceId)) ?? TEXT_FONTS[0];
  const effectiveInk = technique.fixedInkHex ?? state.inkHex;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(safeX, safeY, safeW, safeH, 8);
  ctx.clip();

  if (state.artworkDataUrl && state.artworkMode === "on-product") {
    try {
      const artImg = await loadImageCached(state.artworkDataUrl);
      const ax = safeX + (state.artworkX / 100) * safeW;
      const ay = safeY + (state.artworkY / 100) * safeH;
      const aw = safeW * state.artworkScale;
      const ratio =
        artImg.naturalWidth && artImg.naturalHeight
          ? artImg.naturalHeight / artImg.naturalWidth
          : 1;
      const ah = aw * ratio;

      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate((state.artworkRotation * Math.PI) / 180);

      if (technique.id === "blind-deboss") {
        ctx.globalAlpha = 0.65;
        ctx.globalCompositeOperation = "multiply";
      } else if (technique.id === "uv-print" || technique.id === "puff-print") {
        ctx.globalAlpha = 0.94;
        ctx.shadowColor = "rgba(0,0,0,0.22)";
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 1.5;
      } else if (technique.id === "gold-foil" || technique.id === "silver-foil") {
        ctx.globalAlpha = 0.96;
        ctx.shadowColor = "rgba(245,158,11,0.35)";
        ctx.shadowBlur = 4;
      } else {
        ctx.globalAlpha = 0.93;
      }

      ctx.drawImage(artImg, -aw / 2, -ah / 2, aw, ah);
      ctx.restore();
    } catch {
      // Ignore image draw failure
    }
  }

  if (state.text.trim() || state.textLine2.trim()) {
    const tx = safeX + (state.textX / 100) * safeW;
    const ty = safeY + (state.textY / 100) * safeH;
    let scaledSize = Math.round((state.textSize / 500) * size * 1.15);

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate((state.textRotation * Math.PI) / 180);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Auto-shrink font if text exceeds 88% of safe print zone width (prevents narrow-bottle clipping)
    if (state.text.trim()) {
      ctx.font = `700 ${scaledSize}px ${fontChoice.cssFamily}`;
      const measured = ctx.measureText(state.text).width;
      const maxTextW = safeW * 0.88;
      if (measured > maxTextW && measured > 0) {
        scaledSize = Math.max(12, Math.floor(scaledSize * (maxTextW / measured)));
      }
    }

    if (technique.id === "gold-foil") {
      const grad = ctx.createLinearGradient(-80, -20, 80, 20);
      grad.addColorStop(0, "#FDE68A");
      grad.addColorStop(0.45, "#F59E0B");
      grad.addColorStop(1, "#B45309");
      ctx.fillStyle = grad;
      ctx.shadowColor = "rgba(0,0,0,0.28)";
      ctx.shadowBlur = 2;
      ctx.shadowOffsetY = 1;
    } else if (technique.id === "silver-foil") {
      const grad = ctx.createLinearGradient(-80, -20, 80, 20);
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(0.5, "#CBD5E1");
      grad.addColorStop(1, "#64748B");
      ctx.fillStyle = grad;
      ctx.shadowColor = "rgba(0,0,0,0.28)";
      ctx.shadowBlur = 2;
      ctx.shadowOffsetY = 1;
    } else if (technique.id === "blind-deboss") {
      ctx.fillStyle = "rgba(18, 12, 8, 0.56)";
      ctx.shadowColor = "rgba(255, 255, 255, 0.32)";
      ctx.shadowBlur = 1;
      ctx.shadowOffsetY = 1.5;
    } else if (
      technique.id === "chain-embroidery" ||
      technique.id === "raised-embroidery" ||
      technique.id === "puff-print"
    ) {
      ctx.fillStyle = effectiveInk;
      ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 2;
    } else {
      ctx.fillStyle = effectiveInk;
      ctx.globalAlpha = 0.92;
    }

    if (state.text.trim()) {
      ctx.font = `700 ${scaledSize}px ${fontChoice.cssFamily}`;
      const yOffset = state.textLine2.trim() ? -scaledSize * 0.48 : 0;
      ctx.fillText(state.text, 0, yOffset);
    }

    if (state.textLine2.trim()) {
      const subSize = Math.max(10, Math.round(scaledSize * 0.54));
      ctx.font = `600 ${subSize}px ${fontChoice.cssFamily}`;
      ctx.fillText(state.textLine2, 0, scaledSize * 0.56);
    }

    ctx.restore();
  }

  ctx.restore();
}
