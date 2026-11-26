"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  CustomProduct,
  FontChoiceId,
  TEXT_FONTS,
} from "@/data/catalog";
import { CustomDesignState } from "@/lib/pricingEngine";
import { Grid, Move, Ruler, Sun, Sparkles, ZoomIn, ZoomOut } from "lucide-react";

interface ProductPreviewStageProps {
  product: CustomProduct;
  state: CustomDesignState;
  onUpdatePosition: (
    target: "text" | "artwork",
    xPct: number,
    yPct: number
  ) => void;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  compact?: boolean;
}

type StageView = "front" | "detail" | "spec";

export function ProductPreviewStage({
  product,
  state,
  onUpdatePosition,
  svgRef,
  compact = false,
}: ProductPreviewStageProps) {
  const [view, setView] = useState<StageView>("front");
  const [warmLight, setWarmLight] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [zoomed, setZoomed] = useState(false);
  const [dragging, setDragging] = useState<"text" | "artwork" | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const primaryHex = useMemo(() => {
    const sw = product.zones[0].swatches.find((s) => s.id === state.zones.primary);
    return sw?.hex ?? product.zones[0].swatches[0].hex;
  }, [product, state.zones.primary]);

  const secondaryHex = useMemo(() => {
    const sw = product.zones[1].swatches.find((s) => s.id === state.zones.secondary);
    return sw?.hex ?? product.zones[1].swatches[0].hex;
  }, [product, state.zones.secondary]);

  const accentHex = useMemo(() => {
    const sw = product.zones[2].swatches.find((s) => s.id === state.zones.accent);
    return sw?.hex ?? product.zones[2].swatches[0].hex;
  }, [product, state.zones.accent]);

  const material =
    product.materials.find((m) => m.id === state.materialId) ?? product.materials[0];
  const technique =
    product.techniques.find((t) => t.id === state.techniqueId) ?? product.techniques[0];
  const fontChoice =
    TEXT_FONTS.find((f) => f.id === (state.fontId as FontChoiceId)) ?? TEXT_FONTS[0];

  const isBlank = technique.id === "none";
  const effectiveInk = technique.fixedInkHex ?? state.inkHex;

  // Map % inside safe zone -> SVG 500x500 coordinate space
  const safeX = (product.safeZoneBox.xPct / 100) * 500;
  const safeY = (product.safeZoneBox.yPct / 100) * 500;
  const safeW = (product.safeZoneBox.wPct / 100) * 500;
  const safeH = (product.safeZoneBox.hPct / 100) * 500;

  const textSvgX = safeX + (state.textX / 100) * safeW;
  const textSvgY = safeY + (state.textY / 100) * safeH;

  const artSvgX = safeX + (state.artworkX / 100) * safeW;
  const artSvgY = safeY + (state.artworkY / 100) * safeH;
  const artWidth = safeW * state.artworkScale;
  const artHeight = artWidth;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;

    // Convert viewport % to safeZone %
    const relX = ((px - product.safeZoneBox.xPct) / product.safeZoneBox.wPct) * 100;
    const relY = ((py - product.safeZoneBox.yPct) / product.safeZoneBox.hPct) * 100;

    let clampedX = Math.max(8, Math.min(92, Math.round(relX)));
    let clampedY = Math.max(10, Math.min(90, Math.round(relY)));

    // Gentle magnetic snap to center axis
    if (Math.abs(clampedX - 50) <= 4) clampedX = 50;
    if (Math.abs(clampedY - 50) <= 4) clampedY = 50;

    onUpdatePosition(dragging, clampedX, clampedY);
  };

  const handlePointerUp = () => {
    setDragging(null);
  };

  // Technique-aware filter / fill styling
  const techniqueFilter =
    technique.id === "blind-deboss"
      ? "url(#cf-deboss-filter)"
      : technique.id === "gold-foil" || technique.id === "silver-foil"
      ? "url(#cf-foil-glow)"
      : technique.id === "chain-embroidery" ||
        technique.id === "raised-embroidery" ||
        technique.id === "puff-print"
      ? "url(#cf-embroidery-relief)"
      : undefined;

  const textFill =
    technique.id === "gold-foil"
      ? "url(#cf-gold-foil-grad)"
      : technique.id === "silver-foil"
      ? "url(#cf-silver-foil-grad)"
      : technique.id === "blind-deboss"
      ? "rgba(15, 18, 28, 0.55)"
      : effectiveInk;

  const grainOpacity =
    material.grainType === "pebbled" || material.grainType === "terry" || material.grainType === "corduroy"
      ? 0.22
      : material.grainType === "duck" || material.grainType === "twill" || material.grainType === "fleece"
      ? 0.16
      : material.grainType === "brushed"
      ? 0.14
      : 0.08;

  const renderProductGeometry = () => {
    const viewScale = view === "detail" ? "scale(1.18) translate(-38, -28)" : "";

    switch (product.id) {
      case "hydra-bottle":
        return (
          <g transform={viewScale}>
            {/* Contact shadow */}
            <ellipse cx="250" cy="458" rx="84" ry="15" fill="rgba(15,23,42,0.18)" />
            {/* Twist Cap + Loop Handle */}
            <path
              d="M222 46 C222 30, 278 30, 278 46 L278 62 L264 62 L264 48 C264 40, 236 40, 236 48 L236 62 L222 62 Z"
              fill={secondaryHex}
              stroke="rgba(17,24,39,0.22)"
              strokeWidth="1.5"
            />
            <rect
              x="212"
              y="60"
              width="76"
              height="40"
              rx="8"
              fill={secondaryHex}
              stroke="rgba(17,24,39,0.18)"
              strokeWidth="1.5"
            />
            <rect x="212" y="60" width="76" height="40" rx="8" fill="url(#cf-cyl-sheen)" opacity="0.7" />
            {/* Neck ring */}
            <rect x="208" y="98" width="84" height="10" rx="4" fill="#E2E8F0" stroke="rgba(17,24,39,0.12)" />
            {/* Main Bottle Cylinder */}
            <path
              d="M208 108 C184 128, 174 148, 174 176 L174 404 C174 416, 182 424, 194 424 L306 424 C318 424, 326 416, 326 404 L326 176 C326 148, 316 128, 292 108 Z"
              fill={primaryHex}
            />
            {/* Material texture overlay */}
            <path
              d="M208 108 C184 128, 174 148, 174 176 L174 404 C174 416, 182 424, 194 424 L306 424 C318 424, 326 416, 326 404 L326 176 C326 148, 316 128, 292 108 Z"
              fill="url(#cf-material-noise)"
              opacity={grainOpacity}
            />
            {/* Cylindrical studio lighting */}
            <path
              d="M208 108 C184 128, 174 148, 174 176 L174 404 C174 416, 182 424, 194 424 L306 424 C318 424, 326 416, 326 404 L326 176 C326 148, 316 128, 292 108 Z"
              fill="url(#cf-cyl-sheen)"
            />
            {/* Silicone Boot Base */}
            <path
              d="M172 396 L328 396 L328 432 C328 446, 316 454, 302 454 L198 454 C184 454, 172 446, 172 432 Z"
              fill={accentHex}
            />
            <path
              d="M172 396 L328 396 L328 432 C328 446, 316 454, 302 454 L198 454 C184 454, 172 446, 172 432 Z"
              fill="url(#cf-cyl-sheen)"
              opacity="0.55"
            />
            <line x1="173" y1="396" x2="327" y2="396" stroke="rgba(17,24,39,0.22)" strokeWidth="1.5" />
          </g>
        );

      case "atelier-leather-pouch":
        return (
          <g transform={viewScale}>
            {/* Shadow */}
            <ellipse cx="250" cy="398" rx="185" ry="22" fill="rgba(15,23,42,0.18)" />
            {/* Brass / Hardware Zipper Pull */}
            <rect x="424" y="132" width="28" height="16" rx="6" fill={secondaryHex} stroke="rgba(17,24,39,0.25)" />
            <circle cx="442" cy="140" r="3" fill="#F9FAFB" />
            {/* Zipper Track Top */}
            <rect x="76" y="128" width="348" height="18" rx="5" fill="#1F2937" />
            <line
              x1="82"
              y1="137"
              x2="418"
              y2="137"
              stroke={secondaryHex}
              strokeWidth="6"
              strokeDasharray="4 4"
            />
            {/* Main Leather Body */}
            <rect
              x="64"
              y="142"
              width="372"
              height="244"
              rx="28"
              fill={primaryHex}
              stroke="rgba(17,24,39,0.18)"
              strokeWidth="2"
            />
            {/* Leather pebble/grain */}
            <rect
              x="64"
              y="142"
              width="372"
              height="244"
              rx="28"
              fill="url(#cf-material-noise)"
              opacity={grainOpacity + 0.08}
            />
            {/* Soft leather cushion bevel */}
            <rect
              x="64"
              y="142"
              width="372"
              height="244"
              rx="28"
              fill="url(#cf-pillow-sheen)"
            />
            {/* Perimeter Saddle Stitching */}
            <rect
              x="79"
              y="157"
              width="342"
              height="214"
              rx="20"
              fill="none"
              stroke={accentHex}
              strokeWidth="2.2"
              strokeDasharray="6 5"
              opacity="0.9"
            />
            {/* Corner blind-deboss studio hallmark */}
            <rect x="382" y="330" width="22" height="22" rx="4" fill="none" stroke="rgba(17,24,39,0.22)" strokeWidth="1.2" />
          </g>
        );

      case "studio-heavyweight-hoodie":
        return (
          <g transform={viewScale}>
            <ellipse cx="250" cy="458" rx="158" ry="16" fill="rgba(15,23,42,0.16)" />
            {/* Hood Interior Lining */}
            <path
              d="M192 78 C198 44, 302 44, 308 78 C312 104, 286 122, 250 122 C214 122, 188 104, 192 78 Z"
              fill={secondaryHex}
              stroke="rgba(17,24,39,0.22)"
              strokeWidth="1.5"
            />
            {/* Outer Hood Rim */}
            <path
              d="M174 96 C174 48, 326 48, 326 96 L310 116 C288 128, 212 128, 190 116 Z"
              fill={primaryHex}
              opacity="0.92"
              stroke="rgba(17,24,39,0.18)"
              strokeWidth="1.5"
            />
            {/* Left & Right Drop-Shoulder Sleeves + Boxy Torso */}
            <path
              d="M178 106 L94 148 L56 322 L102 332 L134 198 L138 416 L362 416 L366 198 L398 332 L444 322 L406 148 L322 106 C286 128, 214 128, 178 106 Z"
              fill={primaryHex}
              stroke="rgba(17,24,39,0.2)"
              strokeWidth="1.8"
            />
            {/* Ribbed Cuffs & Hem */}
            <rect x="55" y="318" width="48" height="22" rx="4" transform="rotate(12 55 318)" fill={secondaryHex} opacity="0.9" />
            <rect x="396" y="328" width="48" height="22" rx="4" transform="rotate(-12 396 328)" fill={secondaryHex} opacity="0.9" />
            <rect x="138" y="408" width="224" height="32" rx="6" fill={secondaryHex} stroke="rgba(17,24,39,0.16)" />
            {/* Kangaroo Pocket */}
            <path
              d="M168 326 L332 326 L346 406 L154 406 Z"
              fill={primaryHex}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.6"
            />
            <path
              d="M168 326 L332 326 L346 406 L154 406 Z"
              fill="rgba(0,0,0,0.08)"
            />
            {/* Material Texture & Drape Shading */}
            <path
              d="M178 106 L94 148 L56 322 L102 332 L134 198 L138 416 L362 416 L366 198 L398 332 L444 322 L406 148 L322 106 C286 128, 214 128, 178 106 Z"
              fill="url(#cf-material-noise)"
              opacity={grainOpacity}
            />
            <path
              d="M178 106 L94 148 L56 322 L102 332 L134 198 L138 416 L362 416 L366 198 L398 332 L444 322 L406 148 L322 106 C286 128, 214 128, 178 106 Z"
              fill="url(#cf-pillow-sheen)"
            />
            {/* Drawcords & Metal Aglets */}
            <path d="M228 122 L222 192" stroke={accentHex} strokeWidth="5" strokeLinecap="round" />
            <path d="M272 122 L278 192" stroke={accentHex} strokeWidth="5" strokeLinecap="round" />
            <rect x="219" y="188" width="6" height="16" rx="2" fill={accentHex} stroke="rgba(17,24,39,0.35)" />
            <rect x="275" y="188" width="6" height="16" rx="2" fill={accentHex} stroke="rgba(17,24,39,0.35)" />
          </g>
        );

      case "atelier-structured-cap":
        return (
          <g transform={viewScale}>
            <ellipse cx="250" cy="392" rx="185" ry="20" fill="rgba(15,23,42,0.16)" />
            {/* Crown Top Button */}
            <ellipse cx="250" cy="96" rx="13" ry="6" fill={accentHex} stroke="rgba(17,24,39,0.28)" strokeWidth="1.5" />
            {/* 6-Panel Crown Dome */}
            <path
              d="M96 274 C94 156, 158 98, 250 98 C342 98, 406 156, 404 274 Z"
              fill={primaryHex}
              stroke="rgba(17,24,39,0.2)"
              strokeWidth="1.8"
            />
            {/* Panel Seam Lines */}
            <path d="M250 98 L250 264" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
            <path d="M250 98 C196 124, 168 188, 160 268" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
            <path d="M250 98 C304 124, 332 188, 340 268" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
            {/* Stitched Eyelets */}
            <circle cx="196" cy="140" r="5" fill="none" stroke={accentHex} strokeWidth="2.4" />
            <circle cx="304" cy="140" r="5" fill="none" stroke={accentHex} strokeWidth="2.4" />
            <circle cx="136" cy="176" r="4.5" fill="none" stroke={accentHex} strokeWidth="2.2" />
            <circle cx="364" cy="176" r="4.5" fill="none" stroke={accentHex} strokeWidth="2.2" />
            {/* Material Texture */}
            <path
              d="M96 274 C94 156, 158 98, 250 98 C342 98, 406 156, 404 274 Z"
              fill="url(#cf-material-noise)"
              opacity={grainOpacity + 0.05}
            />
            <path
              d="M96 274 C94 156, 158 98, 250 98 C342 98, 406 156, 404 274 Z"
              fill="url(#cf-pillow-sheen)"
            />
            {/* Curved Visor Brim */}
            <path
              d="M92 272 C152 246, 348 246, 408 272 C424 304, 412 344, 366 356 C306 372, 194 372, 134 356 C88 344, 76 304, 92 272 Z"
              fill={secondaryHex}
              stroke="rgba(17,24,39,0.22)"
              strokeWidth="1.8"
            />
            {/* Brim Stitch Arcs */}
            <path
              d="M108 292 C164 268, 336 268, 392 292"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.4"
              strokeDasharray="5 4"
            />
            <path
              d="M118 320 C176 298, 324 298, 382 320"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.4"
              strokeDasharray="5 4"
            />
          </g>
        );

      case "carryall-canvas-tote":
      default:
        return (
          <g transform={viewScale}>
            <ellipse cx="250" cy="456" rx="154" ry="15" fill="rgba(15,23,42,0.17)" />
            {/* Back handle arch */}
            <path
              d="M174 166 L174 84 C174 52, 326 52, 326 84 L326 166"
              fill="none"
              stroke={secondaryHex}
              strokeWidth="22"
              strokeLinecap="round"
              opacity="0.72"
            />
            {/* Front handle arch */}
            <path
              d="M164 176 L164 88 C164 46, 336 46, 336 88 L336 176"
              fill="none"
              stroke={secondaryHex}
              strokeWidth="24"
              strokeLinecap="round"
            />
            {/* Canvas Body */}
            <path
              d="M108 164 L392 164 L376 428 C375 438, 366 446, 354 446 L146 446 C134 446, 125 438, 124 428 Z"
              fill={primaryHex}
              stroke="rgba(17,24,39,0.18)"
              strokeWidth="1.8"
            />
            {/* Reinforced Base Gusset */}
            <path
              d="M119 362 L381 362 L376 428 C375 438, 366 446, 354 446 L146 446 C134 446, 125 438, 124 428 Z"
              fill={accentHex}
              stroke="rgba(17,24,39,0.2)"
              strokeWidth="1.5"
            />
            {/* Extended Webbing Straps down front */}
            <rect x="152" y="164" width="24" height="200" fill={secondaryHex} />
            <rect x="324" y="164" width="24" height="200" fill={secondaryHex} />
            {/* Box stitch markers */}
            <rect x="155" y="172" width="18" height="22" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
            <rect x="327" y="172" width="18" height="22" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
            {/* Canvas grain & studio light */}
            <path
              d="M108 164 L392 164 L376 428 C375 438, 366 446, 354 446 L146 446 C134 446, 125 438, 124 428 Z"
              fill="url(#cf-material-noise)"
              opacity={grainOpacity}
            />
            <path
              d="M108 164 L392 164 L376 428 C375 438, 366 446, 354 446 L146 446 C134 446, 125 438, 124 428 Z"
              fill="url(#cf-pillow-sheen)"
            />
          </g>
        );
    }
  };

  return (
    <div className="cf-card rounded-3xl p-3 sm:p-4 flex flex-col gap-3">
      {/* Top Preview Toolbar */}
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--cf-border)]">
          <div className="inline-flex items-center p-1 rounded-xl bg-[var(--cf-subtle)] border border-[var(--cf-border)] text-xs font-medium">
            {(
              [
                ["front", "Front Stage"],
                ["detail", "Macro Focus"],
                ["spec", "Spec Blueprint"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  view === id
                    ? "bg-[var(--cf-surface)] text-[var(--cf-ink)] shadow-sm font-semibold"
                    : "text-[var(--cf-muted)] hover:text-[var(--cf-ink)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowSafeZone((v) => !v)}
              title="Toggle safe print zone guides"
              className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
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
              title="Toggle studio lighting temperature"
              className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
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
              title="Toggle 1.25x zoom"
              className="h-8 w-8 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-muted)] hover:text-[var(--cf-ink)] inline-flex items-center justify-center cursor-pointer"
            >
              {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}

      {/* Interactive Stage Canvas */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative w-full aspect-square max-h-[520px] rounded-2xl overflow-hidden border border-[var(--cf-border)] select-none touch-none ${
          view === "spec"
            ? "bg-[#0F172A] text-white"
            : warmLight
            ? "bg-gradient-to-b from-[#FAF5EC] to-[#EFE8DA] dark:from-[#1B1813] dark:to-[#111827]"
            : "bg-gradient-to-b from-[#F8FAFC] to-[#EDF2F7] dark:from-[#161F30] dark:to-[#0B0F19]"
        }`}
      >
        <div className="absolute inset-0 cf-studio-grid opacity-80 pointer-events-none" />

        {/* Top-left floating material & technique readout */}
        <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-mono font-medium bg-[var(--cf-surface)]/92 text-[var(--cf-ink)] border border-[var(--cf-border)] backdrop-blur-sm">
            {material.name}
          </span>
          {!isBlank && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-mono font-medium bg-[var(--cf-cobalt)] text-white inline-flex items-center gap-1 shadow-xs">
              <Sparkles className="w-3 h-3" />
              {technique.name}
            </span>
          )}
        </div>

        {/* SVG Live Product Compositor */}
        <svg
          ref={svgRef}
          viewBox="0 -22 500 544"
          className={`w-full h-full transition-transform duration-300 cf-ease ${
            zoomed ? "scale-[1.22]" : "scale-100"
          }`}
          role="img"
          aria-label={`Live customization preview of ${product.name}`}
        >
          <defs>
            {/* Cylindrical horizontal lighting */}
            <linearGradient id="cf-cyl-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(0,0,0,0.28)" />
              <stop offset="22%" stopColor="rgba(255,255,255,0.22)" />
              <stop offset="38%" stopColor="rgba(255,255,255,0.06)" />
              <stop offset="76%" stopColor="rgba(0,0,0,0.16)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.34)" />
            </linearGradient>

            {/* Soft textile/leather studio sheen */}
            <radialGradient id="cf-pillow-sheen" cx="35%" cy="28%" r="75%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
              <stop offset="55%" stopColor="rgba(255,255,255,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.24)" />
            </radialGradient>

            {/* 24k Gold & Silver Foil Gradients */}
            <linearGradient id="cf-gold-foil-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="35%" stopColor="#F59E0B" />
              <stop offset="70%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>

            <linearGradient id="cf-silver-foil-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>

            {/* Procedural surface grain */}
            <filter id="cf-noise-filter">
              <feTurbulence
                type="fractalNoise"
                baseFrequency={material.grainType === "pebbled" ? "0.75" : "1.4"}
                numOctaves="3"
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <pattern id="cf-material-noise" width="120" height="120" patternUnits="userSpaceOnUse">
              <rect width="120" height="120" filter="url(#cf-noise-filter)" opacity="0.55" />
            </pattern>

            {/* Blind deboss inner shadow */}
            <filter id="cf-deboss-filter" x="-15%" y="-15%" width="130%" height="130%">
              <feOffset dx="0" dy="1.5" />
              <feGaussianBlur stdDeviation="1.2" result="blur" />
              <feComposite in2="SourceAlpha" operator="arithmetic" k2="-1" k3="1" result="shadowDiff" />
              <feFlood floodColor="#000000" floodOpacity="0.55" />
              <feComposite in2="shadowDiff" operator="in" />
              <feComposite in2="SourceGraphic" operator="over" />
            </filter>

            {/* Foil specular lift */}
            <filter id="cf-foil-glow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="rgba(245,158,11,0.45)" />
            </filter>

            {/* Raised embroidery shadow */}
            <filter id="cf-embroidery-relief" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="2" stdDeviation="1.2" floodColor="rgba(15,23,42,0.45)" />
            </filter>

            <clipPath id="cf-safe-clip">
              <rect x={safeX} y={safeY} width={safeW} height={safeH} rx="8" />
            </clipPath>
          </defs>

          {/* Product Body */}
          {renderProductGeometry()}

          {/* Spec Blueprint Dimension Callouts */}
          {view === "spec" && (
            <g stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="4 4" fill="none">
              <rect x={safeX} y={safeY} width={safeW} height={safeH} rx="6" />
              <line x1={safeX} y1={safeY - 16} x2={safeX + safeW} y2={safeY - 16} strokeDasharray="none" />
              <text
                x={safeX + safeW / 2}
                y={safeY - 22}
                textAnchor="middle"
                fill="#38BDF8"
                stroke="none"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {product.printZoneMm.width}mm × {product.printZoneMm.height}mm
              </text>
            </g>
          )}

          {/* Safe Print Zone & Center Snap Guides */}
          {showSafeZone && view !== "spec" && (
            <g pointerEvents="none">
              <rect
                x={safeX}
                y={safeY}
                width={safeW}
                height={safeH}
                rx="8"
                fill="none"
                stroke="#2563EB"
                strokeWidth="1.4"
                strokeDasharray="5 5"
                opacity={dragging ? 0.85 : 0.42}
              />
              {dragging && (
                <>
                  <line
                    x1={safeX + safeW / 2}
                    y1={safeY}
                    x2={safeX + safeW / 2}
                    y2={safeY + safeH}
                    stroke="#F59E0B"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={safeX}
                    y1={safeY + safeH / 2}
                    x2={safeX + safeW}
                    y2={safeY + safeH / 2}
                    stroke="#F59E0B"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                </>
              )}
            </g>
          )}

          {/* Personalization Layer Clipped to Safe Zone */}
          <g clipPath="url(#cf-safe-clip)">
            {/* Uploaded Reference Image */}
            {state.artworkDataUrl && state.artworkMode === "on-product" && !isBlank && (
              <g
                transform={`translate(${artSvgX}, ${artSvgY}) rotate(${state.artworkRotation})`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDragging("artwork");
                }}
                style={{ cursor: "grab" }}
                filter={techniqueFilter}
              >
                <image
                  href={state.artworkDataUrl}
                  x={-artWidth / 2}
                  y={-artHeight / 2}
                  width={artWidth}
                  height={artHeight}
                  preserveAspectRatio="xMidYMid meet"
                  opacity={technique.id === "blind-deboss" ? 0.72 : 0.94}
                />
                {showSafeZone && (
                  <rect
                    x={-artWidth / 2 - 4}
                    y={-artHeight / 2 - 4}
                    width={artWidth + 8}
                    height={artHeight + 8}
                    rx="4"
                    fill="transparent"
                    stroke={dragging === "artwork" ? "#F59E0B" : "rgba(37,99,235,0.28)"}
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                )}
              </g>
            )}

            {/* Custom Text Layer */}
            {(state.text.trim() || state.textLine2.trim()) && !isBlank && (
              <g
                transform={`translate(${textSvgX}, ${textSvgY}) rotate(${state.textRotation})`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDragging("text");
                }}
                style={{ cursor: "grab" }}
                filter={techniqueFilter}
              >
                {state.text.trim() && (
                  <text
                    x="0"
                    y={state.textLine2.trim() ? -state.textSize * 0.35 : state.textSize * 0.32}
                    textAnchor="middle"
                    fill={textFill}
                    fontFamily={fontChoice.cssFamily}
                    fontSize={state.textSize}
                    fontWeight="700"
                    letterSpacing={state.fontId === "space-grotesk" ? "0.06em" : "0.02em"}
                  >
                    {state.text}
                  </text>
                )}
                {state.textLine2.trim() && (
                  <text
                    x="0"
                    y={state.textSize * 0.78}
                    textAnchor="middle"
                    fill={textFill}
                    fontFamily={fontChoice.cssFamily}
                    fontSize={Math.max(11, Math.round(state.textSize * 0.56))}
                    fontWeight="600"
                    letterSpacing="0.08em"
                    opacity="0.92"
                  >
                    {state.textLine2}
                  </text>
                )}
              </g>
            )}
          </g>
        </svg>

        {/* Bottom Drag Hint */}
        {!compact && (
          <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[var(--cf-surface)]/90 text-[var(--cf-muted)] border border-[var(--cf-border)] backdrop-blur-sm">
              <Move className="w-3 h-3 text-[var(--cf-cobalt)]" />
              Drag text or emblem to reposition
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--cf-surface)]/90 text-[var(--cf-muted)] border border-[var(--cf-border)] backdrop-blur-sm">
              <Ruler className="w-3 h-3 text-[var(--cf-amber)]" />
              {product.printZoneMm.width}×{product.printZoneMm.height}mm
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
