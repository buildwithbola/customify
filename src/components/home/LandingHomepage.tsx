"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Download,
  ImagePlus,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { CUSTOM_PRODUCTS } from "@/data/catalog";
import { formatMoney } from "@/lib/pricingEngine";
import { InteractiveWalkthrough } from "./InteractiveWalkthrough";

const HERO_SWATCHES = [
  { id: "cobalt", label: "Studio Cobalt", hex: "#2563EB", technique: "Laser Etch", total: "$52.00" },
  { id: "obsidian", label: "Obsidian Ink", hex: "#111827", technique: "24k Gold Foil", total: "$54.00" },
  { id: "amber", label: "Craft Amber", hex: "#F59E0B", technique: "UV Full-Color", total: "$58.00" },
  { id: "saddle", label: "Saddle Cognac", hex: "#B87A4B", technique: "Blind Deboss", total: "$76.00" },
];

export function LandingHomepage() {
  const [heroSwatchIdx, setHeroSwatchIdx] = useState(0);
  const activeHeroSwatch = HERO_SWATCHES[heroSwatchIdx];

  return (
    <div className="w-full">
      {/* 1. HERO SECTION */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-8 sm:pt-14 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 min-w-0 max-w-full space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--cf-border)] bg-[var(--cf-surface)] text-xs font-mono font-medium text-[var(--cf-ink)] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[var(--cf-cobalt)]" />
              <span>PRODUCT CUSTOMIZATION STUDIO · SHOPIFY OS 2.0</span>
            </div>

            <h1
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.035em] leading-[1.04] text-[var(--cf-ink)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Let customers make it{" "}
              <span className="text-[var(--cf-cobalt)]">theirs</span> before they buy.
            </h1>

            <p className="text-base sm:text-lg text-[var(--cf-body)] leading-relaxed max-w-xl">
              Personalize fashion apparel, leather goods, drinkware, and daily carry in real time—with multi-zone colours, material swaps, client-side reference image cleanup, and live dynamic pricing.
            </p>

            {/* Quick Interactive Hero Swatch Teaser */}
            <div className="cf-card rounded-2xl p-3.5 sm:p-4 max-w-lg space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[var(--cf-muted)]">
                  QUICK PREVIEW · <strong className="text-[var(--cf-ink)]">{activeHeroSwatch.label}</strong>
                </span>
                <span className="cf-tabular font-mono font-bold text-[var(--cf-cobalt)]">
                  {activeHeroSwatch.technique} · {activeHeroSwatch.total}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {HERO_SWATCHES.map((sw, idx) => (
                  <button
                    key={sw.id}
                    type="button"
                    onClick={() => setHeroSwatchIdx(idx)}
                    aria-label={`Preview ${sw.label}`}
                    className={`h-9 flex-1 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer transition-all ${
                      idx === heroSwatchIdx
                        ? "border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)] text-[var(--cf-ink)] ring-1 ring-[var(--cf-cobalt)]"
                        : "border-[var(--cf-border)] bg-[var(--cf-bg)] text-[var(--cf-muted)]"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: sw.hex }}
                    />
                    <span className="hidden sm:inline truncate">{sw.label.split(" ")[1]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/studio"
                className="h-12 px-6 rounded-2xl bg-[var(--cf-cobalt)] hover:bg-[var(--cf-cobalt-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-md cf-btn-tactile"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Customization Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/#walkthrough"
                className="h-12 px-5 rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-cobalt)] text-sm font-semibold text-[var(--cf-ink)] inline-flex items-center gap-2 cf-btn-tactile"
              >
                <span>See Step-by-Step Guide</span>
              </Link>
            </div>
          </div>

          {/* Right Studio Flat-Lay Showcase Card */}
          <div className="lg:col-span-6 min-w-0 max-w-full">
            <div className="cf-card rounded-3xl p-3 sm:p-4 relative overflow-hidden">
              <div className="relative aspect-[16/11] w-full rounded-2xl overflow-hidden bg-[var(--cf-subtle)] border border-[var(--cf-border)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/studio/hero-flatlay.jpg"
                  alt="Customify material swatches, cobalt insulated bottle, and monogrammed leather pouch"
                  className="w-full h-full object-cover object-bottom scale-[1.08] origin-bottom"
                />
                {/* Live tint glaze responding to hero swatch teaser */}
                <div
                  className="absolute inset-0 pointer-events-none transition-colors duration-300"
                  style={{
                    backgroundColor: activeHeroSwatch.hex,
                    opacity: 0.08,
                    mixBlendMode: "multiply",
                  }}
                />
              </div>

              {/* Floating Live Dynamic Price Tag */}
              <div className="mt-3 rounded-2xl bg-[var(--cf-bg)] border border-[var(--cf-border)] p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-8 h-8 rounded-xl border border-black/15 shrink-0"
                    style={{ backgroundColor: activeHeroSwatch.hex }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--cf-ink)] truncate">
                      {activeHeroSwatch.label} · {activeHeroSwatch.technique}
                    </p>
                    <p className="text-[11px] font-mono text-[var(--cf-muted)] truncate">
                      Live preview + 300 DPI pre-press check
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="cf-tabular px-3 py-1 rounded-full bg-[var(--cf-amber)] text-[#111827] text-xs font-mono font-bold">
                    {activeHeroSwatch.total}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE STEP-BY-STEP WALKTHROUGH */}
      <InteractiveWalkthrough />

      {/* 3. CUSTOMIZABLE PRODUCT SHOWCASE (INCLUDING FASHION) */}
      <section id="products" className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 sm:py-20 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--cf-cobalt)] font-semibold">
              STARTER STUDIO CATALOG · 5 CUSTOMIZABLE SILHOUETTES
            </span>
            <h2
              className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--cf-ink)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Pick a canvas and start personalizing.
            </h2>
          </div>
          <Link
            href="/studio"
            className="text-sm font-semibold text-[var(--cf-cobalt)] hover:underline inline-flex items-center gap-1.5"
          >
            <span>Open full studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CUSTOM_PRODUCTS.map((product) => (
            <Link
              key={product.id}
              href={`/studio?product=${product.id}`}
              className="cf-card cf-card-interactive rounded-3xl p-4 flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-3.5">
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[var(--cf-subtle)] border border-[var(--cf-border)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.studioImage}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 cf-ease"
                  />
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold ${
                      product.category === "Fashion"
                        ? "bg-[var(--cf-amber)] text-[#111827]"
                        : "bg-[#111827]/85 text-white"
                    }`}
                  >
                    {product.category}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="text-lg font-bold text-[var(--cf-ink)] group-hover:text-[var(--cf-cobalt)] transition-colors"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {product.name}
                    </h3>
                    <span className="cf-tabular text-sm font-mono font-bold text-[var(--cf-ink)] shrink-0">
                      {formatMoney(product.basePriceCents)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--cf-muted)] leading-relaxed">
                    {product.tagline}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--cf-border)] flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  {product.zones[0].swatches.slice(0, 4).map((sw) => (
                    <span
                      key={sw.id}
                      className="w-4 h-4 rounded-full border border-black/15"
                      style={{ backgroundColor: sw.hex }}
                      title={sw.name}
                    />
                  ))}
                  <span className="text-[11px] font-mono text-[var(--cf-muted)] ml-1">
                    {product.zones.length} zones
                  </span>
                </div>
                <span className="font-semibold text-[var(--cf-cobalt)] inline-flex items-center gap-1">
                  Customize <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. BUILT-IN PRO FEATURES + RENT VS OWN SHOPIFY ARCHITECTURE */}
      <section id="shopify" className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 sm:py-20 scroll-mt-20">
        <div className="cf-card rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 min-w-0 max-w-full space-y-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--cf-amber-soft)] text-[var(--cf-ink)] text-xs font-mono font-semibold">
                <Code2 className="w-3.5 h-3.5 text-[var(--cf-amber)]" />
                BUILT FOR CONVERSION &amp; OWNERSHIP
              </span>
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[var(--cf-ink)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Zero monthly personalizer fees. Native Shopify OS 2.0 ready.
              </h2>
              <p className="text-sm text-[var(--cf-muted)] leading-relaxed">
                Instead of embedding sluggish $59–$99/mo third-party iframes, Customify runs natively in the theme layer and pushes clean line-item properties straight to <code className="font-mono text-xs px-1 py-0.5 rounded bg-[var(--cf-subtle)]">/cart/add.js</code>.
              </p>
            </div>

            <div className="lg:col-span-7 min-w-0 max-w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                {
                  icon: <ImagePlus className="w-4 h-4 text-[var(--cf-cobalt)]" />,
                  title: "1-Click White BG Removal & Stencil",
                  desc: "Strip flat JPEG backgrounds client-side and convert customer logos into Foil, Laser, or Deboss stamps.",
                },
                {
                  icon: <ShieldCheck className="w-4 h-4 text-[var(--cf-amber)]" />,
                  title: "Live Print DPI & Contrast Guard",
                  desc: "Calculates true physical DPI against millimeter print bounds and alerts low-contrast ink pairings.",
                },
                {
                  icon: <Users className="w-4 h-4 text-[var(--cf-cobalt)]" />,
                  title: "Team Multi-Name Batch Roster",
                  desc: "Paste 5+ or 10+ names to preview every personalized item live and unlock automatic bulk tier pricing.",
                },
                {
                  icon: <Download className="w-4 h-4 text-[var(--cf-amber)]" />,
                  title: "Spec Proof PNG + .liquid Export",
                  desc: "Download workshop-ready PNG proof sheets and export portable sections/customify-studio.liquid.",
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg)] p-4 space-y-1.5"
                >
                  <div className="flex items-center gap-2 font-semibold text-sm text-[var(--cf-ink)]">
                    {feat.icon}
                    <span>{feat.title}</span>
                  </div>
                  <p className="text-xs text-[var(--cf-muted)] leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-[var(--cf-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--cf-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--cf-cobalt)]" />
                Integer-cent pricing math
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--cf-cobalt)]" />
                IndexedDB draft compare
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--cf-cobalt)]" />
                In-studio 5-step guided tour
              </span>
            </div>

            <Link
              href="/studio"
              className="h-11 px-5 rounded-xl bg-[var(--cf-ink)] text-[var(--cf-bg)] text-sm font-semibold inline-flex items-center gap-2 cf-btn-tactile shrink-0"
            >
              <span>Launch Workbench</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
