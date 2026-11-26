"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useBag } from "@/components/BagProvider";
import { CUSTOM_PRODUCTS, getProductById } from "@/data/catalog";
import { formatMoney } from "@/lib/pricingEngine";
import {
  buildShopifyCartAddPayload,
  generateMetaobjectJson,
  generateShopifyLiquidSection,
} from "@/lib/shopifyExport";
import { encodeDesignToQuery } from "@/lib/urlState";

export function CartAndShopifyDrawer() {
  const {
    items,
    drawerOpen,
    drawerTab,
    closeDrawer,
    setDrawerTab,
    removeFromBag,
    clearBag,
    bagTotalCents,
  } = useBag();

  const [copiedCode, setCopiedCode] = useState(false);
  const [checkoutToast, setCheckoutToast] = useState(false);

  const sampleProduct = useMemo(() => {
    if (items[0]) return getProductById(items[0].productId);
    return CUSTOM_PRODUCTS[0];
  }, [items]);

  const activePayload = useMemo(() => {
    if (items[0]) {
      return buildShopifyCartAddPayload(
        sampleProduct,
        items[0].state,
        items[0].price,
        items[0].proofId
      );
    }
    return {
      note: "Add a customized item in /studio to inspect its live line-item properties.",
      endpoint: "POST /cart/add.js",
      sampleProduct: sampleProduct.name,
      variantId: Number(sampleProduct.shopifyVariantId),
    };
  }, [items, sampleProduct]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(activePayload, null, 2));
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!drawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Customify Bag and Shopify Exporter"
    >
      <div className="absolute inset-0" onClick={closeDrawer} />
      <aside className="relative z-10 w-full max-w-md bg-[var(--cf-surface)] border-l border-[var(--cf-border)] h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--cf-border)] flex items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-xl bg-[var(--cf-subtle)] border border-[var(--cf-border)]">
            <button
              type="button"
              onClick={() => setDrawerTab("bag")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                drawerTab === "bag"
                  ? "bg-[var(--cf-surface)] text-[var(--cf-ink)] shadow-xs"
                  : "text-[var(--cf-muted)]"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" />
              Bag ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab("shopify")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                drawerTab === "shopify"
                  ? "bg-[var(--cf-surface)] text-[var(--cf-ink)] shadow-xs"
                  : "text-[var(--cf-muted)]"
              }`}
            >
              <Code2 className="w-3.5 h-3.5 text-[var(--cf-amber)]" />
              Shopify OS 2.0
            </button>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close drawer"
            className="h-9 w-9 rounded-xl border border-[var(--cf-border)] text-[var(--cf-muted)] hover:text-[var(--cf-ink)] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {drawerTab === "bag" ? (
            items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--cf-border-strong)] p-8 text-center space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-[var(--cf-cobalt-soft)] text-[var(--cf-cobalt)] mx-auto flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <p className="font-semibold text-[var(--cf-ink)]">Your studio bag is empty</p>
                <p className="text-sm text-[var(--cf-muted)]">
                  Personalize any bottle, leather pouch, hoodie, cap, or canvas tote in the studio to preview itemized cart specs.
                </p>
                <Link
                  href="/studio"
                  onClick={closeDrawer}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--cf-cobalt)] text-white text-sm font-semibold"
                >
                  Open Customization Studio
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg)] p-3.5 flex gap-3.5 items-start"
                >
                  {item.previewThumbDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.previewThumbDataUrl}
                      alt={item.productName}
                      className="w-20 h-20 rounded-xl object-cover border border-[var(--cf-border)] shrink-0 bg-white"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-[var(--cf-subtle)] border border-[var(--cf-border)] shrink-0" />
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-[var(--cf-ink)] truncate">
                        {item.productName}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromBag(item.id)}
                        aria-label={`Remove ${item.productName}`}
                        className="text-[var(--cf-muted)] hover:text-red-500 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs font-mono text-[var(--cf-cobalt)]">
                      {item.proofId} · Qty {item.price.effectiveQuantity}
                    </p>
                    <p className="text-xs text-[var(--cf-muted)]">
                      {item.materialName} · {item.techniqueName}
                    </p>
                    <p className="text-xs text-[var(--cf-muted)] truncate">
                      {item.zoneSummary}
                    </p>
                    {item.state.text && (
                      <p className="text-xs font-medium text-[var(--cf-ink)]">
                        Text: &ldquo;{item.state.text}&rdquo;
                      </p>
                    )}

                    <div className="pt-1.5 flex items-center justify-between gap-2">
                      <Link
                        href={`/studio?${encodeDesignToQuery(item.state)}`}
                        onClick={closeDrawer}
                        className="text-xs font-medium text-[var(--cf-cobalt)] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Re-edit</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                      <span className="cf-tabular text-sm font-bold text-[var(--cf-ink)]">
                        {formatMoney(item.price.totalCents)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg)] p-4 space-y-2">
                <p className="text-xs font-mono uppercase tracking-wider text-[var(--cf-cobalt)] font-semibold">
                  Native Shopify OS 2.0 Architecture
                </p>
                <p className="text-sm text-[var(--cf-body)] leading-relaxed">
                  Every customization serializes cleanly into native Shopify <code className="font-mono text-xs px-1 py-0.5 rounded bg-[var(--cf-subtle)]">/cart/add.js</code> line-item properties—eliminating $49–$99/mo iframe apps.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-[var(--cf-ink)]">
                    POST /cart/add.js Payload
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="text-xs font-medium text-[var(--cf-cobalt)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCode ? "Copied" : "Copy JSON"}
                  </button>
                </div>
                <pre className="p-3.5 rounded-2xl bg-[#0F172A] text-[#E2E8F0] text-[11px] font-mono overflow-x-auto leading-relaxed border border-slate-800">
                  {JSON.stringify(activePayload, null, 2)}
                </pre>
              </div>

              <div className="grid grid-cols-1 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(
                      "customify-studio.liquid",
                      generateShopifyLiquidSection(),
                      "text/plain;charset=utf-8"
                    )
                  }
                  className="w-full py-2.5 px-4 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-cobalt)] text-xs font-semibold text-[var(--cf-ink)] inline-flex items-center justify-between cursor-pointer"
                >
                  <span>Download sections/customify-studio.liquid</span>
                  <Download className="w-4 h-4 text-[var(--cf-cobalt)]" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(
                      `metaobject-${sampleProduct.id}.json`,
                      generateMetaobjectJson(sampleProduct),
                      "application/json;charset=utf-8"
                    )
                  }
                  className="w-full py-2.5 px-4 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-amber)] text-xs font-semibold text-[var(--cf-ink)] inline-flex items-center justify-between cursor-pointer"
                >
                  <span>Download Metaobject Schema JSON</span>
                  <Download className="w-4 h-4 text-[var(--cf-amber)]" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {drawerTab === "bag" && items.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-[var(--cf-border)] bg-[var(--cf-surface)] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--cf-muted)] font-medium">Custom Order Subtotal</span>
              <span className="cf-tabular text-lg font-bold text-[var(--cf-ink)]">
                {formatMoney(bagTotalCents)}
              </span>
            </div>

            {checkoutToast && (
              <div className="rounded-xl bg-[var(--cf-amber-soft)] border border-[var(--cf-amber)]/40 px-3 py-2 text-xs text-[var(--cf-ink)] font-medium">
                Demo checkout simulated! Switch to the <button type="button" onClick={() => setDrawerTab("shopify")} className="underline font-semibold cursor-pointer">Shopify OS 2.0 tab</button> to inspect the live line-item payload.
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={clearBag}
                className="px-3.5 py-2.5 rounded-xl border border-[var(--cf-border)] text-xs font-semibold text-[var(--cf-muted)] hover:text-[var(--cf-ink)] cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setCheckoutToast(true)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[var(--cf-cobalt)] hover:bg-[var(--cf-cobalt-hover)] text-white text-sm font-semibold cursor-pointer cf-btn-tactile"
              >
                Simulate Checkout · {formatMoney(bagTotalCents)}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
