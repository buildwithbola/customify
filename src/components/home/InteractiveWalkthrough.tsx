"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Pause, Play } from "lucide-react";
import { getProductById, SAMPLE_EMBLEMS } from "@/data/catalog";
import { renderPodMockupToCanvas } from "@/lib/podCanvasEngine";
import { calculatePrice, CustomDesignState, formatMoney } from "@/lib/pricingEngine";
import { createDefaultState } from "@/lib/urlState";

interface WalkthroughStep {
  num: string;
  shortLabel: string;
  title: string;
  caption: string;
  patch: Partial<CustomDesignState>;
  statusTag: string;
  cursorPos: { x: number; y: number };
}

const STEPS: WalkthroughStep[] = [
  {
    num: "01",
    shortLabel: "Material",
    title: "Select blank & material grade",
    caption:
      "Start with a studio garment or accessory and choose material weight—like 480gsm Loopback Terry or 520gsm Brushed Fleece.",
    patch: {
      materialId: "loopback-480",
      zones: { primary: "bone-chalk", secondary: "tonal-rib", accent: "aglet-silver" },
      text: "",
      textLine2: "",
      techniqueId: "none",
      artworkDataUrl: null,
    },
    statusTag: "480gsm Loopback Terry",
    cursorPos: { x: 26, y: 34 },
  },
  {
    num: "02",
    shortLabel: "Colours",
    title: "Dye independent zones",
    caption:
      "Recolor the body fabric, cuffs, and hardware live while keeping authentic studio seams, folds, and lighting intact.",
    patch: {
      materialId: "brushed-520",
      zones: { primary: "cobalt-fleece", secondary: "contrast-cobalt", accent: "aglet-amber" },
      text: "",
      textLine2: "",
      techniqueId: "none",
      artworkDataUrl: null,
    },
    statusTag: "Studio Cobalt · 520gsm Fleece",
    cursorPos: { x: 58, y: 42 },
  },
  {
    num: "03",
    shortLabel: "Text",
    title: "Add inscription & finish",
    caption:
      "Type custom names or two-line typography and preview Chain-Stitch Embroidery, Puff Print, Laser Etch, or 24k Gold Foil.",
    patch: {
      materialId: "brushed-520",
      zones: { primary: "obsidian-fleece", secondary: "tonal-rib", accent: "aglet-amber" },
      text: "M. AKINLADE",
      textLine2: "ATELIER 01",
      fontId: "space-grotesk",
      techniqueId: "chain-embroidery",
      inkHex: "#FFFFFF",
      textY: 66,
      artworkDataUrl: null,
    },
    statusTag: "Chain-Stitch Embroidery",
    cursorPos: { x: 50, y: 52 },
  },
  {
    num: "04",
    shortLabel: "Artwork",
    title: "Upload & prep reference art",
    caption:
      "Drop a logo or sketch, strip white backgrounds in 1 click, convert to Foil/Laser stencil, and verify real print DPI.",
    patch: {
      materialId: "brushed-520",
      zones: { primary: "obsidian-fleece", secondary: "tonal-rib", accent: "aglet-amber" },
      text: "M. AKINLADE",
      textLine2: "ATELIER 01",
      fontId: "space-grotesk",
      techniqueId: "chain-embroidery",
      inkHex: "#FFFFFF",
      textY: 70,
      artworkY: 30,
      artworkScale: 0.36,
      artworkDataUrl: SAMPLE_EMBLEMS[0].dataUrl,
      artworkRawDataUrl: SAMPLE_EMBLEMS[0].dataUrl,
      artworkName: "Atelier Compass.svg",
    },
    statusTag: "340 DPI · Print-Ready",
    cursorPos: { x: 50, y: 36 },
  },
  {
    num: "05",
    shortLabel: "Proof",
    title: "Dynamic pricing & spec proof",
    caption:
      "Inspect the live integer-cent price ledger, unlock 5+ team batch savings, export a PNG proof sheet, or add to your Shopify bag.",
    patch: {
      materialId: "brushed-520",
      zones: { primary: "obsidian-fleece", secondary: "tonal-rib", accent: "aglet-amber" },
      text: "M. AKINLADE",
      textLine2: "ATELIER 01",
      fontId: "space-grotesk",
      techniqueId: "chain-embroidery",
      inkHex: "#FFFFFF",
      textY: 70,
      artworkY: 30,
      artworkScale: 0.36,
      artworkDataUrl: SAMPLE_EMBLEMS[0].dataUrl,
      artworkRawDataUrl: SAMPLE_EMBLEMS[0].dataUrl,
      artworkName: "Atelier Compass.svg",
      batchEnabled: true,
      batchNamesRaw: "M. Akinlade\nT. Okafor\nA. Bello\nS. Mensah\nD. Adeyemi",
    },
    statusTag: "5+ Batch (-10%) · Ready",
    cursorPos: { x: 74, y: 78 },
  },
];

export function InteractiveWalkthrough() {
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const hoodieProduct = useMemo(() => getProductById("studio-heavyweight-hoodie"), []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTick((t) => (t + 1) % 20);
    }, 950);
    return () => window.clearInterval(timer);
  }, [playing]);

  const activeIdx = Math.floor(tick / 4);
  const beat = tick % 4;
  const activeStep = STEPS[activeIdx];

  const simulatedState = useMemo<CustomDesignState>(() => {
    const base = createDefaultState(hoodieProduct);
    return {
      ...base,
      ...activeStep.patch,
      zones: {
        ...base.zones,
        ...(activeStep.patch.zones ?? {}),
      },
    };
  }, [hoodieProduct, activeStep]);

  const price = useMemo(
    () => calculatePrice(hoodieProduct, simulatedState),
    [hoodieProduct, simulatedState]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const raf = window.requestAnimationFrame(() => {
      renderPodMockupToCanvas(canvas, hoodieProduct, simulatedState, {
        size: 520,
        showSafeZone: activeIdx >= 2,
      }).catch(() => {});
    });
    return () => window.cancelAnimationFrame(raf);
  }, [hoodieProduct, simulatedState, activeIdx]);

  return (
    <section
      id="walkthrough"
      className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 sm:py-20 border-t border-[var(--cf-border)] scroll-mt-16"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-10">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[var(--cf-cobalt)] font-semibold">
            How It Works
          </p>
          <h2
            className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--cf-ink)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Five steps from blank to production proof.
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="h-9 px-3.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-cobalt)] text-xs font-semibold text-[var(--cf-ink)] inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          {playing ? (
            <>
              <Pause className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" />
              <span>Play</span>
            </>
          )}
        </button>
      </div>

      {/* Mobile Compact 5-Step Pill Selector + Single Active Summary Card (Eliminates 5 stacked paragraphs on phones) */}
      <div className="lg:hidden space-y-3 mb-4">
        <div className="grid grid-cols-5 gap-1.5">
          {STEPS.map((step, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={step.num}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setTick(idx * 4);
                }}
                className={`py-2 px-1 rounded-xl border text-center cursor-pointer transition-colors ${
                  active
                    ? "bg-[var(--cf-cobalt)] text-white border-[var(--cf-cobalt)]"
                    : "bg-[var(--cf-surface)] text-[var(--cf-muted)] border-[var(--cf-border)]"
                }`}
              >
                <p className="font-mono text-[10px] font-bold">{step.num}</p>
                <p className="text-[10px] font-semibold truncate">{step.shortLabel}</p>
              </button>
            );
          })}
        </div>
        <div className="rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-3.5 space-y-1">
          <h3
            className="text-sm font-bold text-[var(--cf-ink)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {activeStep.num}. {activeStep.title}
          </h3>
          <p className="text-xs text-[var(--cf-muted)] leading-relaxed">
            {activeStep.caption}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Desktop Full 5-Step List */}
        <div className="hidden lg:flex lg:col-span-6 min-w-0 max-w-full flex-col divide-y divide-[var(--cf-border)] border border-[var(--cf-border)] rounded-2xl bg-[var(--cf-surface)] overflow-hidden">
          {STEPS.map((step, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={step.num}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setTick(idx * 4);
                }}
                className={`w-full text-left p-5 transition-colors cursor-pointer relative ${
                  active ? "bg-[var(--cf-cobalt-soft)]/35" : "hover:bg-[var(--cf-subtle)]/60"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-mono text-xs font-bold ${
                      active
                        ? "bg-[var(--cf-cobalt)] text-white"
                        : "bg-[var(--cf-subtle)] text-[var(--cf-muted)]"
                    }`}
                  >
                    {step.num}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3
                      className="text-base font-bold text-[var(--cf-ink)]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {step.title}
                    </h3>
                    <p className="text-sm text-[var(--cf-muted)] leading-relaxed">
                      {step.caption}
                    </p>
                  </div>
                </div>
                {active && (
                  <div className="mt-3 h-0.5 w-full bg-[var(--cf-border)] overflow-hidden rounded-full">
                    <div
                      className="h-full bg-[var(--cf-cobalt)] transition-all duration-500 cf-ease"
                      style={{ width: `${((beat + 1) / 4) * 100}%` }}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Real Photo POD Walkthrough Preview */}
        <div className="lg:col-span-6 min-w-0 max-w-full border border-[var(--cf-border)] rounded-2xl bg-[var(--cf-surface)] p-3.5 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4">
          <div className="flex items-center justify-between gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 text-[var(--cf-ink)] font-semibold truncate">
              <Check className="w-3.5 h-3.5 text-[var(--cf-cobalt)] shrink-0" />
              <span className="truncate">{activeStep.statusTag}</span>
            </span>
            <span className="cf-tabular font-bold text-[var(--cf-cobalt)] shrink-0">
              {formatMoney(price.unitPriceCents)}
              {price.discountPercent > 0 ? ` · -${price.discountPercent}%` : ""}
            </span>
          </div>

          <div className="relative aspect-square w-full max-w-[290px] sm:max-w-[400px] mx-auto rounded-xl overflow-hidden border border-[var(--cf-border)] bg-[#E8EAEE]">
            <canvas
              ref={canvasRef}
              aria-label="Live Print-on-Demand walkthrough simulation"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute z-10 pointer-events-none transition-all duration-700 cf-ease"
              style={{
                left: `${activeStep.cursorPos.x}%`,
                top: `${activeStep.cursorPos.y}%`,
              }}
            >
              {beat >= 2 && (
                <span className="absolute -inset-2 rounded-full border-2 border-[var(--cf-cobalt)] cf-pulse-ring" />
              )}
              <svg width="24" height="24" viewBox="0 0 24 24" className="drop-shadow-md">
                <path
                  d="M4 3L19 13.2L11.6 14.3L14.2 21L10.8 22.3L8.2 15.6L3.4 19.2Z"
                  fill="#111827"
                  stroke="#FFFFFF"
                  strokeWidth="1.4"
                />
                <path d="M4 3L19 13.2L11.6 14.3L8.2 15.6Z" fill="#F59E0B" />
              </svg>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs">
            <span className="font-mono text-[var(--cf-muted)]">
              STEP {activeStep.num} / 05
            </span>
            <Link
              href="/studio?product=studio-heavyweight-hoodie"
              className="font-semibold text-[var(--cf-cobalt)] hover:underline inline-flex items-center gap-1"
            >
              <span>Open in full studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
