"use client";

import React from "react";
import Link from "next/link";
import { CustomifyLogo } from "@/components/brand/CustomifyLogo";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--cf-border)] bg-[var(--cf-surface)] mt-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-4">
            <CustomifyLogo size="md" />
            <p className="text-sm text-[var(--cf-muted)] max-w-sm leading-relaxed">
              Native product personalization workbench built for merchants and bespoke brands. Zero monthly iframe fees, live multi-zone previews, and deterministic integer-cent pricing.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--cf-border)] bg-[var(--cf-subtle)] text-xs font-mono text-[var(--cf-muted)]">
              <span className="w-2 h-2 rounded-full bg-[var(--cf-amber)]" />
              <span>Shopify OS 2.0 Portable · bwb-* Ready</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-semibold text-[var(--cf-ink)]">Studio</p>
            <ul className="space-y-2 text-[var(--cf-muted)]">
              <li>
                <Link href="/studio" className="hover:text-[var(--cf-cobalt)] transition-colors">
                  Open Customization Studio
                </Link>
              </li>
              <li>
                <Link href="/studio?product=studio-heavyweight-hoodie" className="hover:text-[var(--cf-cobalt)] transition-colors">
                  Fashion · 480gsm Hoodie
                </Link>
              </li>
              <li>
                <Link href="/studio?product=atelier-leather-pouch" className="hover:text-[var(--cf-cobalt)] transition-colors">
                  Leather · Zip Pouch
                </Link>
              </li>
              <li>
                <Link href="/studio?product=hydra-bottle" className="hover:text-[var(--cf-cobalt)] transition-colors">
                  Drinkware · Hydra Bottle
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="font-semibold text-[var(--cf-ink)]">Capabilities</p>
            <ul className="space-y-2 text-[var(--cf-muted)]">
              <li>Multi-zone colours &amp; procedural material finishes</li>
              <li>Client-side white-BG removal &amp; foil/laser stencils</li>
              <li>Pre-press DPI flight-check &amp; PNG proof sheets</li>
              <li>Team multi-name batching &amp; /cart/add.js export</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--cf-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--cf-muted)] font-mono">
          <span>CUSTOMIFY STUDIO · PORTFOLIO SHOWCASE</span>
          <span>BUILT BY BOLA AKINLADE (BUILDWITHBOLA)</span>
        </div>
      </div>
    </footer>
  );
}
