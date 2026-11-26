"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Code2, ImagePlus, ShieldCheck, Users } from "lucide-react";
import { CUSTOM_PRODUCTS, getProductById, ProductId } from "@/data/catalog";
import { preloadAllPodBlanks, renderPodMockupToCanvas } from "@/lib/podCanvasEngine";
import { calculatePrice, CustomDesignState, formatMoney } from "@/lib/pricingEngine";
import { createDefaultState, encodeDesignToQuery } from "@/lib/urlState";
import { InteractiveWalkthrough } from "./InteractiveWalkthrough";

const HERO_PRODUCTS: Array<{ id: ProductId; short: string }> = [
  { id: "studio-heavyweight-hoodie", short: "Hoodie" },
  { id: "hydra-bottle", short: "Bottle" },
  { id: "atelier-structured-cap", short: "Cap" },
  { id: "atelier-leather-pouch", short: "Leather Pouch" },
];

export function LandingHomepage() {
  const [heroProdId, setHeroProdId] = useState<ProductId>("studio-heavyweight-hoodie");
  const [heroPrimarySwatch, setHeroPrimarySwatch] = useState<string>("cobalt-fleece");
  const [heroText, setHeroText] = useState<string>("ATELIER");
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const heroProduct = useMemo(() => getProductById(heroProdId), [heroProdId]);

  // Keep swatch valid when switching hero products
  useEffect(() => {
    const first = heroProduct.zones[0].swatches[0];
    const second = heroProduct.zones[0].swatches[1];
    setHeroPrimarySwatch((second ?? first).id);
  }, [heroProduct]);

  const heroDesign = useMemo<CustomDesignState>(() => {
    const base = createDefaultState(heroProduct);
    const validSwatch =
      heroProduct.zones[0].swatches.find((s) => s.id === heroPrimarySwatch)?.id ??
      heroProduct.zones[0].swatches[0].id;
    const isLightBase =
      validSwatch.includes("chalk") ||
      validSwatch.includes("stone") ||
      validSwatch.includes("ecru") ||
      validSwatch.includes("sand") ||
      validSwatch.includes("heather");
    return {
      ...base,
      zones: {
        ...base.zones,
        primary: validSwatch,
      },
      text: heroText,
      textLine2: "",
      inkHex: isLightBase ? "#111827" : "#FFFFFF",
    };
  }, [heroProduct, heroPrimarySwatch, heroText]);

  const heroPrice = useMemo(
    () => calculatePrice(heroProduct, heroDesign),
    [heroProduct, heroDesign]
  );

  useEffect(() => {
    preloadAllPodBlanks();
  }, []);

  useEffect(() => {
    const canvas = heroCanvasRef.current;
    if (!canvas) return;
    const raf = window.requestAnimationFrame(() => {
      renderPodMockupToCanvas(canvas, heroProduct, heroDesign, {
        size: 560,
        showSafeZone: false,
      }).catch(() => {});
    });
    return () => window.cancelAnimationFrame(raf);
  }, [heroProduct, heroDesign]);

  const studioHandoffUrl = `/studio?${encodeDesignToQuery(heroDesign)}`;

  return (
    <div className="w-full">
      {/* 1. PURPOSEFUL LIVE PRINT-ON-DEMAND HERO */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-10 sm:pt-16 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Clean Editorial Copy */}
          <div className="lg:col-span-5 min-w-0 max-w-full space-y-6">
            <p className="text-xs font-mono uppercase tracking-wider text-[var(--cf-cobalt)] font-semibold">
              Print-on-Demand Personalization Studio
            </p>

            <h1
              className="text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.06] text-[var(--cf-ink)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Let customers customize products in real time.
            </h1>

            <p className="text-base text-[var(--cf-body)] leading-relaxed">
              Test it right here: pick a blank, dye its real studio photography, type your monogram or brand name, and launch straight into the full workbench.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={studioHandoffUrl}
                className="h-11 px-5 rounded-xl bg-[var(--cf-cobalt)] hover:bg-[var(--cf-cobalt-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 cf-btn-tactile"
              >
                <span>Open Full Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/#walkthrough"
                className="h-11 px-5 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-cobalt)] text-sm font-semibold text-[var(--cf-ink)] inline-flex items-center cf-btn-tactile"
              >
                How It Works
              </Link>
            </div>
          </div>

          {/* Right: Live Working Print-on-Demand Hero Preview */}
          <div className="lg:col-span-7 min-w-0 max-w-full border border-[var(--cf-border)] rounded-2xl bg-[var(--cf-surface)] p-4 sm:p-5 space-y-4">
            {/* Top Bar: Switch Real Blank + Live Price */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--cf-border)]">
              <div className="flex flex-wrap items-center gap-1.5">
                {HERO_PRODUCTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHeroProdId(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      heroProdId === item.id
                        ? "bg-[var(--cf-ink)] text-[var(--cf-bg)]"
                        : "bg-[var(--cf-subtle)] text-[var(--cf-muted)] hover:text-[var(--cf-ink)]"
                    }`}
                  >
                    {item.short}
                  </button>
                ))}
              </div>
              <span className="cf-tabular text-sm font-mono font-bold text-[var(--cf-cobalt)]">
                {formatMoney(heroPrice.unitPriceCents)}
              </span>
            </div>

            {/* Canvas + Direct Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-7 aspect-square rounded-xl overflow-hidden border border-[var(--cf-border)] bg-[#E8EAEE]">
                <canvas
                  ref={heroCanvasRef}
                  aria-label={`Live interactive Print-on-Demand preview of ${heroProduct.name}`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="sm:col-span-5 space-y-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--cf-muted)] mb-2">
                    1. Garment / Surface Colour
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {heroProduct.zones[0].swatches.slice(0, 6).map((sw) => {
                      const active = heroDesign.zones.primary === sw.id;
                      return (
                        <button
                          key={sw.id}
                          type="button"
                          onClick={() => setHeroPrimarySwatch(sw.id)}
                          title={sw.name}
                          aria-label={`Dye ${sw.name}`}
                          className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                            active
                              ? "border-[var(--cf-cobalt)] scale-110 ring-2 ring-[var(--cf-cobalt)]/30"
                              : "border-black/15 hover:scale-105"
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="hero-pod-text"
                    className="block text-[11px] font-mono uppercase tracking-wider text-[var(--cf-muted)] mb-1.5"
                  >
                    2. Live Print Text
                  </label>
                  <input
                    id="hero-pod-text"
                    type="text"
                    maxLength={16}
                    value={heroText}
                    onChange={(e) => setHeroText(e.target.value)}
                    placeholder="Type name or monogram"
                    className="w-full h-10 px-3 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] text-sm font-medium text-[var(--cf-ink)] focus:outline-none focus:border-[var(--cf-cobalt)]"
                  />
                </div>

                <div className="pt-1 border-t border-[var(--cf-border)] space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[var(--cf-muted)]">
                    <span>Technique</span>
                    <span className="font-semibold text-[var(--cf-ink)]">
                      {heroProduct.techniques[1]?.name ?? "Custom Finish"}
                    </span>
                  </div>
                  <Link
                    href={studioHandoffUrl}
                    className="w-full h-10 rounded-lg bg-[var(--cf-subtle)] hover:bg-[var(--cf-cobalt)] hover:text-white text-[var(--cf-ink)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Upload Art &amp; Edit Full Build</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CUSTOMIZABLE BLANKS CATALOG (REAL PHOTOGRAPHY) */}
      <section
        id="products"
        className="mx-auto max-w-[1280px] px-4 sm:px-6 py-16 sm:py-20 border-t border-[var(--cf-border)] scroll-mt-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-1.5">
            <p className="text-xs font-mono uppercase tracking-wider text-[var(--cf-cobalt)] font-semibold">
              Print-on-Demand Blanks Catalog
            </p>
            <h2
              className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--cf-ink)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Choose a studio blank to customize.
            </h2>
          </div>
          <Link
            href="/studio"
            className="text-sm font-semibold text-[var(--cf-cobalt)] hover:underline inline-flex items-center gap-1.5"
          >
            <span>Open Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CUSTOM_PRODUCTS.map((product) => (
            <Link
              key={product.id}
              href={`/studio?product=${product.id}`}
              className="group border border-[var(--cf-border)] hover:border-[var(--cf-cobalt)] rounded-2xl bg-[var(--cf-surface)] overflow-hidden transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="aspect-square w-full overflow-hidden bg-[#E8EAEE] border-b border-[var(--cf-border)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.studioImage}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 cf-ease"
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-[var(--cf-muted)]">
                    <span>{product.category.toUpperCase()}</span>
                    <span className="cf-tabular font-bold text-[var(--cf-ink)]">
                      From {formatMoney(product.basePriceCents)}
                    </span>
                  </div>
                  <h3
                    className="text-lg font-bold text-[var(--cf-ink)] group-hover:text-[var(--cf-cobalt)] transition-colors"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {product.name}
                  </h3>
                  <p className="text-sm text-[var(--cf-muted)] leading-relaxed">
                    {product.tagline}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-[var(--cf-border)] flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  {product.zones[0].swatches.slice(0, 4).map((sw) => (
                    <span
                      key={sw.id}
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                  <span className="font-mono text-[var(--cf-muted)] ml-1">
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

      {/* 3. INTERACTIVE 5-STEP WALKTHROUGH */}
      <InteractiveWalkthrough />

      {/* 4. SHOPIFY OS 2.0 & PRODUCTION ARCHITECTURE */}
      <section
        id="shopify"
        className="mx-auto max-w-[1280px] px-4 sm:px-6 py-16 sm:py-20 border-t border-[var(--cf-border)] scroll-mt-16"
      >
        <div className="space-y-2 max-w-2xl mb-10">
          <p className="text-xs font-mono uppercase tracking-wider text-[var(--cf-cobalt)] font-semibold">
            Production &amp; Merchant Architecture
          </p>
          <h2
            className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--cf-ink)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Built to replace $59–$99/mo iframe customizers.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[var(--cf-border)] rounded-2xl bg-[var(--cf-surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--cf-border)] overflow-hidden">
          {[
            {
              icon: <ImagePlus className="w-4 h-4 text-[var(--cf-cobalt)]" />,
              title: "Client White-BG & DPI Check",
              desc: "Strips flat JPEG backgrounds in-browser, generates Foil/Laser stencils, and checks real print DPI.",
            },
            {
              icon: <ShieldCheck className="w-4 h-4 text-[var(--cf-amber)]" />,
              title: "Workshop Spec Proof PNG",
              desc: "Exports a downloadable 1200×760 production card with dyed render, zone hex codes, and mm coordinates.",
            },
            {
              icon: <Users className="w-4 h-4 text-[var(--cf-cobalt)]" />,
              title: "Multi-Name Team Batching",
              desc: "Paste 5+ or 10+ recipient names to preview each build live and apply automatic 10%–15% bulk tiers.",
            },
            {
              icon: <Code2 className="w-4 h-4 text-[var(--cf-amber)]" />,
              title: "Native /cart/add.js & Liquid",
              desc: "Inspect live Shopify line-item payloads and export portable sections/customify-studio.liquid.",
            },
          ].map((feat) => (
            <div key={feat.title} className="p-6 space-y-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--cf-subtle)] flex items-center justify-center">
                {feat.icon}
              </div>
              <h3
                className="text-sm font-bold text-[var(--cf-ink)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {feat.title}
              </h3>
              <p className="text-xs text-[var(--cf-muted)] leading-relaxed">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
