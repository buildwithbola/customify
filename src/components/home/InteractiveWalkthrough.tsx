"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ImagePlus,
  Layers,
  Palette,
  Pause,
  Play,
  Receipt,
  Sparkles,
  Type,
} from "lucide-react";

interface WalkthroughStep {
  num: string;
  title: string;
  caption: string;
  badge: string;
  icon: React.ReactNode;
  material: string;
  bodyHex: string;
  capHex: string;
  text: string;
  technique: string;
  showEmblem: boolean;
  strippedBg: boolean;
  dpiText: string;
  price: string;
  cursorPos: { x: number; y: number };
}

const STEPS: WalkthroughStep[] = [
  {
    num: "01",
    title: "Select Material Grade",
    caption:
      "Pick Powder-Coated Matte, Brushed Steel, Pebbled Leather, or 480gsm Heavyweight Terry with transparent upfront pricing.",
    badge: "Base + Material",
    icon: <Layers className="w-4 h-4" />,
    material: "Brushed 18/8 Steel (+$6)",
    bodyHex: "#111827",
    capHex: "#CBD5E1",
    text: "",
    technique: "Clean Blank",
    showEmblem: false,
    strippedBg: false,
    dpiText: "",
    price: "$48.00",
    cursorPos: { x: 24, y: 24 },
  },
  {
    num: "02",
    title: "Style Multi-Zone Colours",
    caption:
      "Recolor independent hardware zones—body, twist cap, zipper, brim, or silicone boot—with instant contrast checks.",
    badge: "3 Zones Linked",
    icon: <Palette className="w-4 h-4" />,
    material: "Powder-Coated Matte",
    bodyHex: "#2563EB",
    capHex: "#F59E0B",
    text: "",
    technique: "Clean Blank",
    showEmblem: false,
    strippedBg: false,
    dpiText: "",
    price: "$44.00",
    cursorPos: { x: 64, y: 34 },
  },
  {
    num: "03",
    title: "Add Names & Tactile Finish",
    caption:
      "Type monograms or two-line text, pick fonts, and preview real Laser Etch, 24k Gold Foil, Blind Deboss, or Embroidery.",
    badge: "Drag & Snap",
    icon: <Type className="w-4 h-4" />,
    material: "Powder-Coated Matte",
    bodyHex: "#2563EB",
    capHex: "#CBD5E1",
    text: "B.A.",
    technique: "Laser Etch (+$10)",
    showEmblem: false,
    strippedBg: false,
    dpiText: "",
    price: "$52.00",
    cursorPos: { x: 48, y: 60 },
  },
  {
    num: "04",
    title: "Upload Reference Art & Prep",
    caption:
      "Drop any PNG/JPG/SVG logo, strip white backgrounds in 1 click, convert to Foil/Laser stencil, and verify live 300+ DPI.",
    badge: "Flight-Check",
    icon: <ImagePlus className="w-4 h-4" />,
    material: "Powder-Coated Matte",
    bodyHex: "#2563EB",
    capHex: "#CBD5E1",
    text: "B.A.",
    technique: "Laser Etch (+$10)",
    showEmblem: true,
    strippedBg: true,
    dpiText: "340 DPI · Print-Ready",
    price: "$60.00",
    cursorPos: { x: 50, y: 40 },
  },
  {
    num: "05",
    title: "Dynamic Ledger & Proof PNG",
    caption:
      "Review itemized integer-cent pricing, unlock 5+ team batch discounts, export a Spec Proof PNG, or push straight to Shopify.",
    badge: "Shopify Ready",
    icon: <Receipt className="w-4 h-4" />,
    material: "Powder-Coated Matte",
    bodyHex: "#2563EB",
    capHex: "#CBD5E1",
    text: "B.A.",
    technique: "Laser Etch (+$10)",
    showEmblem: true,
    strippedBg: true,
    dpiText: "Proof CF-94K2 Ready",
    price: "$60.00",
    cursorPos: { x: 78, y: 82 },
  },
];

export function InteractiveWalkthrough() {
  // Single pure monotonic tick (0..19) so React 19 Strict Mode never double-advances
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTick((t) => (t + 1) % 20);
    }, 900);
    return () => window.clearInterval(timer);
  }, [playing]);

  const activeIdx = Math.floor(tick / 4);
  const beat = tick % 4;
  const activeStep = STEPS[activeIdx];

  return (
    <section id="walkthrough" className="mx-auto max-w-[1280px] px-4 sm:px-6 py-16 sm:py-24 scroll-mt-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="space-y-2.5 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--cf-cobalt-soft)] text-[var(--cf-cobalt)] text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            STEP-BY-STEP INTERACTIVE WALKTHROUGH
          </span>
          <h2
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--cf-ink)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            From blank silhouette to workshop-ready proof in 5 steps.
          </h2>
          <p className="text-sm sm:text-base text-[var(--cf-muted)]">
            Watch the studio flow automatically or click any step below to inspect how material upgrades, multi-zone colours, artwork cleanup, and dynamic pricing stay in lockstep.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="h-10 px-4 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-cobalt)] text-xs font-semibold text-[var(--cf-ink)] inline-flex items-center gap-2 self-start md:self-auto cursor-pointer cf-btn-tactile"
        >
          {playing ? (
            <>
              <Pause className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" />
              <span>Pause Demo</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" />
              <span>Play Demo</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: 5 Clickable Step Cards */}
        <div className="lg:col-span-6 min-w-0 max-w-full flex flex-col gap-2.5">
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
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                  active
                    ? "bg-[var(--cf-surface)] border-[var(--cf-cobalt)] shadow-md"
                    : "bg-[var(--cf-surface)]/70 border-[var(--cf-border)] hover:border-[var(--cf-border-strong)]"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-mono text-xs font-bold transition-colors ${
                      active
                        ? "bg-[var(--cf-cobalt)] text-white"
                        : "bg-[var(--cf-subtle)] text-[var(--cf-muted)]"
                    }`}
                  >
                    {step.num}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className="text-sm sm:text-base font-bold text-[var(--cf-ink)]"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {step.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-[var(--cf-subtle)] text-[10px] font-mono text-[var(--cf-muted)] shrink-0">
                        {step.badge}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--cf-muted)] leading-relaxed">
                      {step.caption}
                    </p>
                  </div>
                </div>

                {/* Live step beat progress bar */}
                {active && (
                  <div className="mt-3 h-1 w-full rounded-full bg-[var(--cf-subtle)] overflow-hidden">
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

        {/* Right: Animated Live Studio Simulator */}
        <div className="lg:col-span-6 min-w-0 max-w-full cf-card rounded-3xl p-4 sm:p-6 flex flex-col justify-between gap-4 relative overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--cf-border)] pb-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--cf-cobalt)]" />
              <span className="text-xs font-mono font-semibold text-[var(--cf-ink)] truncate">
                SIMULATED STUDIO · STEP {activeStep.num}
              </span>
            </div>
            <span className="cf-tabular px-2.5 py-1 rounded-full bg-[var(--cf-amber)] text-[#111827] text-xs font-mono font-bold shrink-0">
              {activeStep.price}
            </span>
          </div>

          {/* Animated Product Stage */}
          <div className="relative flex-1 min-h-[300px] rounded-2xl border border-[var(--cf-border)] bg-gradient-to-b from-[#F8FAFC] to-[#E2E8F0]/60 dark:from-[#161F30] dark:to-[#0B0F19] cf-studio-grid overflow-hidden flex items-center justify-center p-4">
            {/* Floating Telemetry Chips */}
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--cf-surface)] border border-[var(--cf-border)] text-[var(--cf-ink)]">
                {activeStep.material}
              </span>
              {activeStep.dpiText && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--cf-cobalt)] text-white inline-flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  {activeStep.dpiText}
                </span>
              )}
            </div>

            {/* Live Bottle SVG */}
            <svg viewBox="0 0 320 320" className="w-60 h-60 sm:w-68 sm:h-68">
              <defs>
                <linearGradient id="wt-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(0,0,0,0.26)" />
                  <stop offset="25%" stopColor="rgba(255,255,255,0.22)" />
                  <stop offset="80%" stopColor="rgba(0,0,0,0.16)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0.3)" />
                </linearGradient>
              </defs>
              <ellipse cx="160" cy="292" rx="54" ry="10" fill="rgba(15,23,42,0.16)" />
              <rect
                x="132"
                y="34"
                width="56"
                height="28"
                rx="6"
                fill={activeStep.capHex}
                style={{ transition: "fill 350ms cubic-bezier(0.22,1,0.36,1)" }}
              />
              <path
                d="M132 66 C116 80, 110 92, 110 112 L110 268 C110 278, 118 284, 128 284 L192 284 C202 284, 210 278, 210 268 L210 112 C210 92, 204 80, 188 66 Z"
                fill={activeStep.bodyHex}
                style={{ transition: "fill 380ms cubic-bezier(0.22,1,0.36,1)" }}
              />
              <path
                d="M132 66 C116 80, 110 92, 110 112 L110 268 C110 278, 118 284, 128 284 L192 284 C202 284, 210 278, 210 268 L210 112 C210 92, 204 80, 188 66 Z"
                fill="url(#wt-sheen)"
              />
              {/* Safe zone outline */}
              <rect
                x="124"
                y="112"
                width="72"
                height="128"
                rx="6"
                fill="none"
                stroke="#60A5FA"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                opacity="0.7"
              />
              {/* Emblem in step 4 & 5 */}
              {activeStep.showEmblem && (
                <g transform="translate(160, 152)">
                  <circle cx="0" cy="0" r="18" fill="none" stroke="#F8FAFC" strokeWidth="2.5" />
                  <path d="M0 -12 L4 -4 L12 0 L4 4 L0 12 L-4 4 L-12 0 L-4 -4 Z" fill="#F8FAFC" />
                </g>
              )}
              {/* Text in step 3, 4, 5 */}
              {activeStep.text && (
                <text
                  x="160"
                  y={activeStep.showEmblem ? 202 : 180}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="22"
                  fontWeight="700"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                >
                  {activeStep.text}
                </text>
              )}
            </svg>

            {/* Animated Customify Pointer Cursor + Click Ripple */}
            <div
              className="absolute z-20 pointer-events-none transition-all duration-700 cf-ease"
              style={{
                left: `${activeStep.cursorPos.x}%`,
                top: `${activeStep.cursorPos.y}%`,
              }}
            >
              {beat >= 2 && (
                <span className="absolute -inset-2 rounded-full border-2 border-[var(--cf-cobalt)] cf-pulse-ring" />
              )}
              <svg width="26" height="26" viewBox="0 0 24 24" className="drop-shadow-md">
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

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs font-mono text-[var(--cf-muted)]">
              TECHNIQUE: <strong className="text-[var(--cf-ink)]">{activeStep.technique}</strong>
            </p>
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--cf-cobalt)] hover:underline"
            >
              <span>Try this live in Studio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
