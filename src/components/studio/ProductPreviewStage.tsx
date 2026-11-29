"use client";

import React, { useEffect, useRef, useState } from "react";
import { Grid, Move, Ruler, Sun, ZoomIn, ZoomOut } from "lucide-react";
import { CustomProduct } from "@/data/catalog";
import { CustomDesignState } from "@/lib/pricingEngine";
import { preloadAllPodBlanks, renderPodMockupToCanvas } from "@/lib/podCanvasEngine";

interface ProductPreviewStageProps {
  product: CustomProduct;
  state: CustomDesignState;
  onUpdatePosition: (
    target: "text" | "artwork",
    xPct: number,
    yPct: number
  ) => void;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
  compact?: boolean;
}

type StageView = "front" | "macro" | "spec";

export function ProductPreviewStage({
  product,
  state,
  onUpdatePosition,
  canvasRef: externalCanvasRef,
  compact = false,
}: ProductPreviewStageProps) {
  const internalRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRef = externalCanvasRef ?? internalRef;
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [view, setView] = useState<StageView>("front");
  const [warmLight, setWarmLight] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(!compact);
  const [zoomed, setZoomed] = useState(false);
  const [dragging, setDragging] = useState<"text" | "artwork" | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  const material =
    product.materials.find((m) => m.id === state.materialId) ?? product.materials[0];
  const technique =
    product.techniques.find((t) => t.id === state.techniqueId) ?? product.techniques[0];

  useEffect(() => {
    preloadAllPodBlanks();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rafId = window.requestAnimationFrame(() => {
      renderPodMockupToCanvas(canvas, product, state, {
        size: compact ? 520 : 640,
        showSafeZone: false,
        warmLight,
      })
        .then(() => {
          if (!cancelled) setCanvasReady(true);
        })
        .catch(() => {});
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [canvasRef, product, state, warmLight, compact]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;

    const relX = ((px - product.safeZoneBox.xPct) / product.safeZoneBox.wPct) * 100;
    const relY = ((py - product.safeZoneBox.yPct) / product.safeZoneBox.hPct) * 100;

    if (relX < -15 || relX > 115 || relY < -15 || relY > 115) return;

    const hasArt = Boolean(state.artworkDataUrl) && state.artworkMode === "on-product";
    const hasText = Boolean(state.text.trim() || state.textLine2.trim());
    if (!hasArt && !hasText) return;

    if (hasArt && hasText) {
      const dArt = Math.hypot(relX - state.artworkX, relY - state.artworkY);
      const dText = Math.hypot(relX - state.textX, relY - state.textY);
      setDragging(dArt <= dText ? "artwork" : "text");
    } else if (hasArt) {
      setDragging("artwork");
    } else {
      setDragging("text");
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;

    const relX = ((px - product.safeZoneBox.xPct) / product.safeZoneBox.wPct) * 100;
    const relY = ((py - product.safeZoneBox.yPct) / product.safeZoneBox.hPct) * 100;

    let clampedX = Math.max(12, Math.min(88, Math.round(relX)));
    let clampedY = Math.max(12, Math.min(88, Math.round(relY)));

    if (Math.abs(clampedX - 50) <= 4) clampedX = 50;
    if (Math.abs(clampedY - 50) <= 4) clampedY = 50;

    onUpdatePosition(dragging, clampedX, clampedY);
  };

  const handlePointerUp = () => setDragging(null);

  return (
    <div className="cf-card rounded-2xl sm:rounded-3xl p-2 sm:p-4 flex flex-col gap-2 sm:gap-3">
      {!compact && (
        <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-[var(--cf-border)]">
          <div className="inline-flex items-center p-0.5 sm:p-1 rounded-xl bg-[var(--cf-subtle)] border border-[var(--cf-border)] text-[11px] sm:text-xs font-medium">
            {(
              [
                ["front", "Photo"],
                ["macro", "Zoom"],
                ["spec", "Spec"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`px-2 sm:px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  view === id
                    ? "bg-[var(--cf-surface)] text-[var(--cf-ink)] shadow-2xs font-semibold"
                    : "text-[var(--cf-muted)] hover:text-[var(--cf-ink)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setShowSafeZone((v) => !v)}
              aria-label="Toggle print zone guide"
              title="Toggle print zone guide"
              className={`h-8 px-2 sm:px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                showSafeZone
                  ? "border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)] text-[var(--cf-cobalt)]"
                  : "border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-muted)]"
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print Zone</span>
            </button>

            <button
              type="button"
              onClick={() => setWarmLight((v) => !v)}
              aria-label="Toggle studio lighting"
              title="Toggle studio lighting"
              className={`h-8 px-2 sm:px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                warmLight
                  ? "border-[var(--cf-amber)] bg-[var(--cf-amber-soft)] text-[var(--cf-ink)]"
                  : "border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-muted)]"
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-[var(--cf-amber)]" />
              <span className="hidden sm:inline">{warmLight ? "Warm" : "Daylight"}</span>
            </button>

            <button
              type="button"
              onClick={() => setZoomed((v) => !v)}
              aria-label="Toggle preview zoom"
              title="Toggle zoom"
              className="h-8 w-8 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-muted)] hover:text-[var(--cf-ink)] inline-flex items-center justify-center cursor-pointer"
            >
              {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}

      {/* Centered Square Studio Stage — Compact 228px on Mobile so Controls stay visible simultaneously */}
      <div className="w-full rounded-xl sm:rounded-2xl overflow-hidden border border-[var(--cf-border)] bg-[#E8EAEE] flex items-center justify-center">
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`relative w-[228px] h-[228px] sm:w-[320px] sm:h-[320px] lg:w-full lg:h-auto lg:aspect-square lg:max-h-[520px] select-none touch-none ${
            !compact ? "cursor-grab active:cursor-grabbing" : ""
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.studioImage}
            alt={product.name}
            className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-transform duration-300 cf-ease ${
              zoomed || view === "macro" ? "scale-[1.28]" : "scale-100"
            }`}
          />
          <canvas
            ref={canvasRef}
            aria-label={`Live photorealistic Print-on-Demand preview of ${product.name}`}
            className={`relative w-full h-full object-cover transition-all duration-300 cf-ease ${
              canvasReady ? "opacity-100" : "opacity-0"
            } ${zoomed || view === "macro" ? "scale-[1.28]" : "scale-100"}`}
          />

          {(showSafeZone || view === "spec") && (
            <div
              className="absolute pointer-events-none rounded-lg border border-dashed transition-opacity"
              style={{
                left: `${product.safeZoneBox.xPct}%`,
                top: `${product.safeZoneBox.yPct}%`,
                width: `${product.safeZoneBox.wPct}%`,
                height: `${product.safeZoneBox.hPct}%`,
                borderColor: view === "spec" ? "#F59E0B" : "#2563EB",
                backgroundColor:
                  view === "spec" ? "rgba(37, 99, 235, 0.08)" : "transparent",
              }}
            >
              {view === "spec" && (
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded bg-[#111827] text-white text-[10px] font-mono">
                  {product.printZoneMm.width}×{product.printZoneMm.height}mm
                </span>
              )}
              {dragging && (
                <>
                  <span className="absolute inset-y-0 left-1/2 w-px bg-[var(--cf-amber)]/80" />
                  <span className="absolute inset-x-0 top-1/2 h-px bg-[var(--cf-amber)]/80" />
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Desktop-only quiet spec footer (hidden on small mobile to preserve vertical viewport for controls) */}
      {!compact && (
        <div className="hidden sm:flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--cf-muted)] px-1">
          <span className="inline-flex items-center gap-1.5">
            <Move className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" />
            <span>Drag text or artwork inside print zone</span>
          </span>
          <span className="inline-flex items-center gap-3">
            <span>{material.name}</span>
            {technique.id !== "none" && (
              <span className="text-[var(--cf-cobalt)] font-semibold">{technique.name}</span>
            )}
            <span className="inline-flex items-center gap-1">
              <Ruler className="w-3 h-3 text-[var(--cf-amber)]" />
              {product.printZoneMm.width}×{product.printZoneMm.height}mm
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
