"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Moon, ShoppingBag, Sun } from "lucide-react";
import { CustomifyLogo } from "@/components/brand/CustomifyLogo";
import { useTheme } from "@/components/ThemeProvider";
import { useBag } from "@/components/BagProvider";

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { totalCount, openDrawer } = useBag();
  const isStudio = pathname?.startsWith("/studio");

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--cf-border)] cf-glass-dock">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-cobalt)] rounded-lg"
          aria-label="Customify Home"
        >
          <CustomifyLogo size="sm" />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--cf-muted)]">
          <Link href="/#products" className="hover:text-[var(--cf-ink)] transition-colors">
            Products
          </Link>
          <Link href="/#walkthrough" className="hover:text-[var(--cf-ink)] transition-colors">
            How It Works
          </Link>
          <Link href="/#shopify" className="hover:text-[var(--cf-ink)] transition-colors">
            Shopify OS 2.0
          </Link>
          <Link
            href="/studio"
            className={`transition-colors ${
              isStudio ? "text-[var(--cf-cobalt)] font-semibold" : "hover:text-[var(--cf-ink)]"
            }`}
          >
            Studio
          </Link>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="h-9 w-9 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-ink)] hover:border-[var(--cf-cobalt)] inline-flex items-center justify-center cf-btn-tactile cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-[var(--cf-amber)]" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => openDrawer("bag")}
            aria-label={`Open bag (${totalCount} items)`}
            className="h-9 px-2.5 sm:px-3 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-ink)] hover:border-[var(--cf-cobalt)] inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium cf-btn-tactile cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[var(--cf-cobalt)]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="cf-tabular font-mono text-xs font-semibold text-[var(--cf-cobalt)]">
              {totalCount}
            </span>
          </button>

          {!isStudio ? (
            <Link
              href="/studio"
              className="h-9 px-3 sm:px-4 rounded-lg bg-[var(--cf-cobalt)] hover:bg-[var(--cf-cobalt-hover)] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cf-btn-tactile whitespace-nowrap"
            >
              <span>Open Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openDrawer("shopify")}
              className="h-9 px-3 sm:px-3.5 rounded-lg bg-[var(--cf-ink)] text-[var(--cf-bg)] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cf-btn-tactile cursor-pointer whitespace-nowrap"
            >
              <span>Shopify</span>
              <span className="hidden sm:inline">OS 2.0</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
