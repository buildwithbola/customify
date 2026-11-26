"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, ShoppingBag, Sun, Sparkles, ArrowRight } from "lucide-react";
import { CustomifyLogo } from "@/components/brand/CustomifyLogo";
import { useTheme } from "@/components/ThemeProvider";
import { useBag } from "@/components/BagProvider";

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { totalCount, openDrawer } = useBag();
  const isStudio = pathname?.startsWith("/studio");

  return (
    <header className="sticky top-0 z-40 w-full px-3 sm:px-6 pt-3">
      <div className="mx-auto max-w-[1280px] cf-glass-dock border border-[var(--cf-border)] rounded-2xl px-3.5 sm:px-5 h-[62px] flex items-center justify-between gap-2 shadow-sm">
        <Link
          href="/"
          className="inline-flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-cobalt)] rounded-lg"
          aria-label="Customify Home"
        >
          <CustomifyLogo size="sm" />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--cf-muted)]">
          <Link
            href="/#walkthrough"
            className="hover:text-[var(--cf-ink)] transition-colors"
          >
            How It Works
          </Link>
          <Link
            href="/#products"
            className="hover:text-[var(--cf-ink)] transition-colors"
          >
            Catalog
          </Link>
          <Link
            href="/#shopify"
            className="hover:text-[var(--cf-ink)] transition-colors"
          >
            Shopify OS 2.0
          </Link>
          <Link
            href="/studio"
            className={`transition-colors ${
              isStudio
                ? "text-[var(--cf-cobalt)] font-semibold"
                : "hover:text-[var(--cf-ink)]"
            }`}
          >
            Live Studio
          </Link>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-ink)] hover:border-[var(--cf-cobalt)] inline-flex items-center justify-center cf-btn-tactile cursor-pointer"
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-[var(--cf-amber)]" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => openDrawer("bag")}
            aria-label={`Open bag (${totalCount} items)`}
            className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-ink)] hover:border-[var(--cf-cobalt)] inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium cf-btn-tactile cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[var(--cf-cobalt)]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="cf-tabular inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold bg-[var(--cf-cobalt-soft)] text-[var(--cf-cobalt)]">
              {totalCount}
            </span>
          </button>

          {!isStudio ? (
            <Link
              href="/studio"
              className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-[var(--cf-cobalt)] hover:bg-[var(--cf-cobalt-hover)] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm cf-btn-tactile whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 hidden sm:inline" />
              <span>Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openDrawer("shopify")}
              className="h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl bg-[var(--cf-ink)] text-[var(--cf-bg)] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cf-btn-tactile cursor-pointer whitespace-nowrap"
            >
              <span className="hidden sm:inline">Shopify</span>
              <span>OS 2.0</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
