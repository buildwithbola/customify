"use client";

import React from "react";
import Link from "next/link";
import { CustomifyLogo } from "@/components/brand/CustomifyLogo";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--cf-border)] bg-[var(--cf-surface)] mt-8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <CustomifyLogo size="sm" />
          <p className="text-xs text-[var(--cf-muted)]">
            Print-on-Demand Product Customization Studio · Shopify OS 2.0 Portable
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--cf-muted)]">
          <Link href="/studio" className="hover:text-[var(--cf-ink)]">
            Live Studio
          </Link>
          <Link href="/#products" className="hover:text-[var(--cf-ink)]">
            Blanks Catalog
          </Link>
          <Link href="/#walkthrough" className="hover:text-[var(--cf-ink)]">
            How It Works
          </Link>
          <span className="font-mono text-[11px] text-[var(--cf-muted)]">
            BUILDWITHBOLA
          </span>
        </div>
      </div>
    </footer>
  );
}
