import { CUSTOM_PRODUCTS, CustomProduct, FontChoiceId, TEXT_FONTS } from "@/data/catalog";
import { CustomDesignState } from "./pricingEngine";

interface CachedPair {
  size: number;
  bgBuffer: Uint8ClampedArray;
  fgPixels: Uint8ClampedArray;
  fgIndices: Int32Array; // Pre-indexed pixel positions where fg alpha > 2
  fgAlphas: Float32Array;
  fgLums: Float32Array;
}

const pairCache = new Map<string, CachedPair>();
const dyedBaseCache = new Map<string, HTMLCanvasElement>();
const imgCache = new Map<string, HTMLImageElement>();
const inflightImages = new Map<string, Promise<HTMLImageElement>>();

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
  const inflight = inflightImages.get(src);
  if (inflight) return inflight;

  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgCache.set(src, img);
      inflightImages.delete(src);
      resolve(img);
    };
    img.onerror = (err) => {
      inflightImages.delete(src);
      reject(err);
    };
    img.src = src;
  });
  inflightImages.set(src, p);
  return p;
}

export function getCutoutSrc(studioImage: string): string {
  return studioImage.replace(/\.jpg$/i, "-fg.webp");
}

let preloadedOnce = false;
export function preloadAllPodBlanks(): void {
  if (preloadedOnce || typeof window === "undefined") return;
  preloadedOnce = true;
  for (const prod of CUSTOM_PRODUCTS) {
    loadImageCached(prod.studioImage).catch(() => {});
    loadImageCached(getCutoutSrc(prod.studioImage)).catch(() => {});
  }
}

async function getCachedPair(studioImage: string, size = 640): Promise<CachedPair> {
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

  const bgBuffer = bgCtx.getImageData(0, 0, size, size).data;
  const fgPixels = fgCtx.getImageData(0, 0, size, size).data;

  // Pre-collect only foreground pixel indices so dyeing skips ~65% empty background
  const indices: number[] = [];
  for (let i = 0; i < size * size; i++) {
    if (fgPixels[i * 4 + 3] > 2) {
      indices.push(i);
    }
  }
  const fgIndices = Int32Array.from(indices);
  const fgAlphas = new Float32Array(fgIndices.length);
  const fgLums = new Float32Array(fgIndices.length);

  for (let k = 0; k < fgIndices.length; k++) {
    const p = fgIndices[k] * 4;
    fgAlphas[k] = fgPixels[p + 3] / 255;
    fgLums[k] = (0.299 * fgPixels[p] + 0.587 * fgPixels[p + 1] + 0.114 * fgPixels[p + 2]) / 224;
  }

  const pair: CachedPair = {
    size,
    bgBuffer,
    fgPixels,
    fgIndices,
    fgAlphas,
    fgLums,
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
      // Exact measured curved brow stitch seam from (0.238, 0.580) -> (0.772, 0.648); back panel x > 0.772 stays crown
      if (xNorm <= 0.772) {
        const t = Math.max(0, Math.min(1, (xNorm - 0.238) / (0.772 - 0.238)));
        const brimSeamY = 0.58 + 0.068 * Math.sin(t * (Math.PI / 2));
        if (yNorm >= brimSeamY) {
          return { rgb: sHex, strength: 0.93 };
        }
      }
      return { rgb: pHex, strength: 0.93 };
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

async function getDyedBaseCanvas(
  product: CustomProduct,
  state: CustomDesignState,
  size: number,
  warmLight: boolean
): Promise<HTMLCanvasElement> {
  const pSwatch =
    product.zones[0].swatches.find((s) => s.id === state.zones.primary) ??
    product.zones[0].swatches[0];
  const sSwatch =
    product.zones[1].swatches.find((s) => s.id === state.zones.secondary) ??
    product.zones[1].swatches[0];
  const aSwatch =
    product.zones[2].swatches.find((s) => s.id === state.zones.accent) ??
    product.zones[2].swatches[0];

  const cacheKey = `${product.id}|${pSwatch.hex}|${sSwatch.hex}|${aSwatch.hex}|${warmLight}|${size}`;
  const hit = dyedBaseCache.get(cacheKey);
  if (hit) return hit;

  const pair = await getCachedPair(product.studioImage, size);
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = size;
  baseCanvas.height = size;
  const ctx = baseCanvas.getContext("2d");
  if (!ctx) return baseCanvas;

  const pRgb = hexToRgb(pSwatch.hex);
  const sRgb = hexToRgb(sSwatch.hex);
  const aRgb = hexToRgb(aSwatch.hex);

  const out = new ImageData(new Uint8ClampedArray(pair.bgBuffer), size, size);
  const dst = out.data;

  if (warmLight) {
    for (let p = 0; p < dst.length; p += 4) {
      dst[p] = Math.min(255, dst[p] + 4);
      dst[p + 2] = Math.max(0, dst[p + 2] - 8);
    }
  }

  const fg = pair.fgPixels;
  const indices = pair.fgIndices;
  const alphas = pair.fgAlphas;
  const lums = pair.fgLums;

  for (let k = 0; k < indices.length; k++) {
    const idx = indices[k];
    const p = idx * 4;
    const x = idx % size;
    const y = (idx - x) / size;
    const xNorm = x / size;
    const yNorm = y / size;

    const { rgb, strength } = resolveZoneHex(product, yNorm, xNorm, pRgb, sRgb, aRgb);

    const lum = lums[k];
    const shaded = Math.min(1.12, Math.max(0.16, lum));
    const targetLum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    const lift = targetLum < 0.18 ? 10 * (1 - shaded) : 0;

    const dyedR = Math.min(255, rgb[0] * shaded + lift);
    const dyedG = Math.min(255, rgb[1] * shaded + lift);
    const dyedB = Math.min(255, rgb[2] * shaded + lift);
    const spec = lum > 0.98 ? (lum - 0.98) * 180 : 0;

    const r = fg[p];
    const g = fg[p + 1];
    const b = fg[p + 2];

    const finalR = Math.min(255, r * (1 - strength) + dyedR * strength + spec);
    const finalG = Math.min(255, g * (1 - strength) + dyedG * strength + spec);
    const finalB = Math.min(255, b * (1 - strength) + dyedB * strength + spec);

    const alpha = alphas[k];
    dst[p] = Math.round(dst[p] * (1 - alpha) + finalR * alpha);
    dst[p + 1] = Math.round(dst[p + 1] * (1 - alpha) + finalG * alpha);
    dst[p + 2] = Math.round(dst[p + 2] * (1 - alpha) + finalB * alpha);
  }

  ctx.putImageData(out, 0, 0);

  // Evict oldest if cache exceeds 32 combinations
  if (dyedBaseCache.size >= 32) {
    const firstKey = dyedBaseCache.keys().next().value;
    if (firstKey) dyedBaseCache.delete(firstKey);
  }
  dyedBaseCache.set(cacheKey, baseCanvas);
  return baseCanvas;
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
  const size = options?.size ?? 640;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Stage 1: Instant cached dyed base canvas (< 0.5ms on text/drag updates!)
  const baseCanvas = await getDyedBaseCanvas(
    product,
    state,
    size,
    Boolean(options?.warmLight)
  );
  ctx.drawImage(baseCanvas, 0, 0, size, size);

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

    if (state.text.trim()) {
      ctx.font = `700 ${scaledSize}px ${fontChoice.cssFamily}`;
      const measured = ctx.measureText(state.text).width;
      const maxTextW = safeW * 0.88;
      if (measured > maxTextW && measured > 0) {
        scaledSize = Math.max(11, Math.floor(scaledSize * (maxTextW / measured)));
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
