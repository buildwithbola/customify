"use client";

import React, { useState } from "react";
import { ArrowLeftRight, FolderOpen, Trash2, X } from "lucide-react";
import { SavedDraft } from "@/lib/draftsDb";
import { formatMoney } from "@/lib/pricingEngine";
import { getProductById } from "@/data/catalog";

interface DraftsCompareModalProps {
  open: boolean;
  drafts: SavedDraft[];
  onClose: () => void;
  onLoadDraft: (draft: SavedDraft) => void;
  onDeleteDraft: (id: string) => void;
}

export function DraftsCompareModal({
  open,
  drafts,
  onClose,
  onLoadDraft,
  onDeleteDraft,
}: DraftsCompareModalProps) {
  const [compareIds, setCompareIds] = useState<string[]>([]);

  if (!open) return null;

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparePair = compareIds
    .map((id) => drafts.find((d) => d.id === id))
    .filter((d): d is SavedDraft => Boolean(d));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Custom Builds and Side-by-Side Comparison"
    >
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl max-h-[88vh] flex flex-col cf-card rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-4 sm:p-5 border-b border-[var(--cf-border)] flex items-center justify-between gap-3">
          <div>
            <h2
              className="text-lg font-bold text-[var(--cf-ink)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Saved Builds &amp; Side-by-Side Compare
            </h2>
            <p className="text-xs text-[var(--cf-muted)]">
              Stored locally in IndexedDB with full artwork. Select up to 2 drafts to compare specs and pricing.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved drafts"
            className="h-9 w-9 rounded-xl border border-[var(--cf-border)] text-[var(--cf-muted)] hover:text-[var(--cf-ink)] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {comparePair.length === 2 && (
            <div className="rounded-2xl border border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)]/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-[var(--cf-cobalt)] inline-flex items-center gap-1.5">
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  SIDE-BY-SIDE COMPARISON
                </span>
                <span className="cf-tabular text-xs font-semibold text-[var(--cf-ink)]">
                  Price Diff:{" "}
                  {formatMoney(
                    Math.abs(comparePair[0].unitPriceCents - comparePair[1].unitPriceCents)
                  )}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {comparePair.map((d) => {
                  const prod = getProductById(d.state.productId);
                  const mat =
                    prod.materials.find((m) => m.id === d.state.materialId) ??
                    prod.materials[0];
                  const tech =
                    prod.techniques.find((t) => t.id === d.state.techniqueId) ??
                    prod.techniques[0];
                  return (
                    <div
                      key={d.id}
                      className="rounded-xl bg-[var(--cf-surface)] border border-[var(--cf-border)] p-3 space-y-2"
                    >
                      <div className="flex items-center gap-2.5">
                        {d.previewThumbDataUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={d.previewThumbDataUrl}
                            alt={d.title}
                            className="w-14 h-14 rounded-lg object-cover border border-[var(--cf-border)] bg-white"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--cf-ink)] truncate">
                            {d.title}
                          </p>
                          <p className="cf-tabular text-sm font-bold text-[var(--cf-cobalt)]">
                            {formatMoney(d.unitPriceCents)}
                          </p>
                        </div>
                      </div>
                      <div className="text-xs text-[var(--cf-muted)] space-y-0.5">
                        <p>Material: {mat.name}</p>
                        <p>Technique: {tech.name}</p>
                        <p>Text: {d.state.text || "None"}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {drafts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--cf-border-strong)] p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[var(--cf-ink)]">No saved drafts yet</p>
              <p className="text-xs text-[var(--cf-muted)]">
                Use &ldquo;Save Draft&rdquo; inside the studio summary tab to store variations and compare finalists.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {drafts.map((draft) => {
                const isCompared = compareIds.includes(draft.id);
                const prod = getProductById(draft.state.productId);
                return (
                  <div
                    key={draft.id}
                    className={`rounded-2xl border p-3.5 flex gap-3 items-start transition-colors ${
                      isCompared
                        ? "border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)]/30"
                        : "border-[var(--cf-border)] bg-[var(--cf-bg)]"
                    }`}
                  >
                    {draft.previewThumbDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={draft.previewThumbDataUrl}
                        alt={draft.title}
                        className="w-16 h-16 rounded-xl object-cover border border-[var(--cf-border)] bg-white shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-[var(--cf-subtle)] border border-[var(--cf-border)] shrink-0" />
                    )}

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[var(--cf-ink)] truncate">
                          {draft.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => onDeleteDraft(draft.id)}
                          aria-label={`Delete ${draft.title}`}
                          className="text-[var(--cf-muted)] hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[var(--cf-muted)] truncate">
                        {prod.name}
                      </p>
                      <p className="cf-tabular text-xs font-bold text-[var(--cf-cobalt)]">
                        {formatMoney(draft.unitPriceCents)} / unit
                      </p>
                      <div className="pt-1.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onLoadDraft(draft);
                            onClose();
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[var(--cf-surface)] border border-[var(--cf-border)] hover:border-[var(--cf-cobalt)] text-xs font-semibold text-[var(--cf-ink)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <FolderOpen className="w-3 h-3" />
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompare(draft.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer border ${
                            isCompared
                              ? "bg-[var(--cf-cobalt)] text-white border-[var(--cf-cobalt)]"
                              : "bg-[var(--cf-surface)] text-[var(--cf-muted)] border-[var(--cf-border)]"
                          }`}
                        >
                          {isCompared ? "Comparing" : "Compare"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
