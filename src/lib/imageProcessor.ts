export interface PrintDpiReport {
  dpi: number;
  status: "optimal" | "acceptable" | "low";
  label: string;
}

export function computePrintDpi(
  naturalWidth: number,
  naturalHeight: number,
  zoneWidthMm: number,
  scaleFraction: number
): PrintDpiReport {
  if (!naturalWidth || !naturalHeight) {
    return { dpi: 300, status: "optimal", label: "Vector / 300+ DPI" };
  }
  const printedWidthInches = Math.max(0.25, (zoneWidthMm * Math.max(0.2, scaleFraction)) / 25.4);
  const dpi = Math.round(naturalWidth / printedWidthInches);
  if (dpi >= 260) {
    return { dpi, status: "optimal", label: `${dpi} DPI · Print-Ready` };
  }
  if (dpi >= 150) {
    return { dpi, status: "acceptable", label: `${dpi} DPI · Good Detail` };
  }
  return { dpi, status: "low", label: `${dpi} DPI · Low Res Warning` };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0");
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const [rs, gs, bs] = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function checkContrastSafety(
  baseHex: string,
  inkHex: string,
  techniqueId: string
): { ratio: number; lowContrast: boolean } {
  if (techniqueId === "blind-deboss" || techniqueId === "none") {
    return { ratio: 4.5, lowContrast: false };
  }
  const l1 = relativeLuminance(baseHex);
  const l2 = relativeLuminance(inkHex);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return {
    ratio: Number(ratio.toFixed(2)),
    lowContrast: ratio < 2.2,
  };
}

export async function processReferenceImage(
  rawDataUrl: string,
  options: {
    removeWhiteBg: boolean;
    stencilMode: boolean;
    inkHex: string;
  }
): Promise<{ dataUrl: string; width: number; height: number }> {
  if (!options.removeWhiteBg && !options.stencilMode) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          dataUrl: rawDataUrl,
          width: img.naturalWidth || 600,
          height: img.naturalHeight || 600,
        });
      };
      img.onerror = () => resolve({ dataUrl: rawDataUrl, width: 600, height: 600 });
      img.src = rawDataUrl;
    });
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const maxDim = 900;
      const w = img.naturalWidth || 600;
      const h = img.naturalHeight || 600;
      const scale = Math.min(1, maxDim / Math.max(w, h));
      const cw = Math.max(1, Math.round(w * scale));
      const ch = Math.max(1, Math.round(h * scale));

      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({ dataUrl: rawDataUrl, width: w, height: h });
        return;
      }

      ctx.drawImage(img, 0, 0, cw, ch);
      const imgData = ctx.getImageData(0, 0, cw, ch);
      const data = imgData.data;
      const targetRgb = hexToRgb(options.inkHex);

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];
        if (a < 8) continue;

        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;

        let newAlpha = a;
        if (options.removeWhiteBg && lum > 232 && sat < 0.14) {
          // Soft alpha feathering for near-white backgrounds
          const fade = Math.max(0, (250 - lum) / 18);
          newAlpha = Math.round(a * Math.min(1, fade));
        }

        if (options.stencilMode && newAlpha > 0) {
          const darkness = 1 - lum / 255;
          const strength = Math.min(1, Math.max(0.15, darkness * 1.45 + sat * 0.65));
          data[i] = targetRgb.r;
          data[i + 1] = targetRgb.g;
          data[i + 2] = targetRgb.b;
          data[i + 3] = Math.round(newAlpha * strength);
        } else {
          data[i + 3] = newAlpha;
        }
      }

      ctx.putImageData(imgData, 0, 0);
      resolve({
        dataUrl: canvas.toDataURL("image/png"),
        width: w,
        height: h,
      });
    };
    img.onerror = () => resolve({ dataUrl: rawDataUrl, width: 600, height: 600 });
    img.src = rawDataUrl;
  });
}
