"use client";

import React from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, X } from "lucide-react";

export interface GuidedTourStep {
  tab: "material" | "colours" | "text" | "artwork" | "summary";
  title: string;
  description: string;
  tip: string;
}

export const STUDIO_TOUR_STEPS: GuidedTourStep[] = [
  {
    tab: "material",
    title: "1. Pick your product & base material",
    description:
      "Start with any of the 5 studio pieces (bottle, leather pouch, heavyweight hoodie, structured cap, or canvas tote) and choose your physical material grade.",
    tip: "Every material upgrade updates the dynamic price ledger in real time.",
  },
  {
    tab: "colours",
    title: "2. Style each zone independently",
    description:
      "Switch between zones (Body, Hardware/Zipper, Trim/Accent) or apply a 1-click Designer Palette. Built-in contrast checks warn you if your print ink blends too closely.",
    tip: "Metallic brass or anodized finishes show transparent price tags upfront.",
  },
  {
    tab: "text",
    title: "3. Add custom text & tactile technique",
    description:
      "Type a monogram or two-line inscription, choose from 4 curated fonts, and pick Laser Etch, 24k Gold Foil, Blind Deboss, Puff Print, or Chain-Stitch Embroidery.",
    tip: "Drag text directly on the live product preview to snap it into place.",
  },
  {
    tab: "artwork",
    title: "4. Upload reference art & flight-check",
    description:
      "Drop your own PNG/JPG/SVG logo—or test one of our 3 instant studio emblems. Strip white backgrounds in 1 click, convert to Foil/Laser stencil, and inspect live print DPI.",
    tip: "Need custom workshop adjustments? Attach a Maker Reference Note right below.",
  },
  {
    tab: "summary",
    title: "5. Team batching, PNG proof & Bag",
    description:
      "Need 5+ or 10+ personalized pieces for a team or event? Toggle Multi-Name Roster to preview every recipient name and unlock automatic 10%–15% tier savings.",
    tip: "Download a Production Spec Proof PNG or add directly to your Shopify-ready Bag.",
  },
];

interface StudioGuidedTourProps {
  open: boolean;
  stepIndex: number;
  onSelectStep: (idx: number) => void;
  onClose: () => void;
}

export function StudioGuidedTour({
  open,
  stepIndex,
  onSelectStep,
  onClose,
}: StudioGuidedTourProps) {
  if (!open) return null;

  const step = STUDIO_TOUR_STEPS[stepIndex] ?? STUDIO_TOUR_STEPS[0];
  const isLast = stepIndex === STUDIO_TOUR_STEPS.length - 1;

  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] z-40 cf-card rounded-2xl p-4 sm:p-5 border-2 border-[var(--cf-cobalt)] shadow-2xl"
      role="dialog"
      aria-label="Studio Guided Walkthrough"
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--cf-amber-soft)] text-[var(--cf-ink)] text-[11px] font-mono font-semibold">
          <Sparkles className="w-3 h-3 text-[var(--cf-amber)]" />
          GUIDE · STEP {stepIndex + 1} / {STUDIO_TOUR_STEPS.length}
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close walkthrough tour"
          className="h-7 w-7 rounded-lg text-[var(--cf-muted)] hover:text-[var(--cf-ink)] hover:bg-[var(--cf-subtle)] inline-flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <h3
        className="text-base font-bold text-[var(--cf-ink)] mb-1.5"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {step.title}
      </h3>
      <p className="text-xs sm:text-sm text-[var(--cf-body)] leading-relaxed mb-2.5">
        {step.description}
      </p>
      <p className="text-xs font-medium text-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)] rounded-xl px-3 py-2 mb-4">
        {step.tip}
      </p>

      {/* Progress dots + navigation */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {STUDIO_TOUR_STEPS.map((s, idx) => (
            <button
              key={s.tab}
              type="button"
              onClick={() => onSelectStep(idx)}
              aria-label={`Jump to tour step ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === stepIndex
                  ? "w-6 bg-[var(--cf-cobalt)]"
                  : "w-2 bg-[var(--cf-border-strong)]"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {stepIndex > 0 && (
            <button
              type="button"
              onClick={() => onSelectStep(stepIndex - 1)}
              className="h-8 px-2.5 rounded-lg border border-[var(--cf-border)] text-xs font-semibold text-[var(--cf-ink)] inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          )}
          {!isLast ? (
            <button
              type="button"
              onClick={() => onSelectStep(stepIndex + 1)}
              className="h-8 px-3 rounded-lg bg-[var(--cf-cobalt)] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              Next
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="h-8 px-3 rounded-lg bg-[#111827] dark:bg-[var(--cf-amber)] text-white dark:text-[#111827] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
