"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookmarkCheck,
  Check,
  ChevronDown,
  Download,
  HelpCircle,
  ImagePlus,
  Layers,
  MoreHorizontal,
  Palette,
  Redo2,
  Share2,
  ShoppingBag,
  Sparkles,
  Type,
  Undo2,
  Users,
  Volume2,
  VolumeX,
  Wand2,
} from "lucide-react";
import {
  CUSTOM_PRODUCTS,
  CustomProduct,
  FontChoiceId,
  getProductById,
  ProductId,
  SAMPLE_EMBLEMS,
  TEXT_FONTS,
  ZoneId,
} from "@/data/catalog";
import {
  calculatePrice,
  CustomDesignState,
  formatMoney,
  parseBatchNames,
} from "@/lib/pricingEngine";
import {
  checkContrastSafety,
  computePrintDpi,
  processReferenceImage,
} from "@/lib/imageProcessor";
import {
  createDefaultState,
  decodeDesignFromParams,
  encodeDesignToQuery,
} from "@/lib/urlState";
import { deleteDraft, listDrafts, saveDraft, SavedDraft } from "@/lib/draftsDb";
import {
  captureCanvasThumbnail,
  downloadProductionProofPng,
  generateProofId,
} from "@/lib/proofGenerator";
import {
  isSoundEnabled,
  playPressStamp,
  playSwatchTick,
  setSoundEnabled,
} from "@/lib/studioSound";
import { useBag } from "@/components/BagProvider";
import { ProductPreviewStage } from "./ProductPreviewStage";
import { STUDIO_TOUR_STEPS, StudioGuidedTour } from "./StudioGuidedTour";
import { DraftsCompareModal } from "./DraftsCompareModal";

type InspectorTab = "material" | "colours" | "text" | "artwork" | "summary";

export function CustomizationStudio() {
  const searchParams = useSearchParams();
  const { addToBag } = useBag();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const ledgerRef = useRef<HTMLDivElement | null>(null);

  const initialState = useMemo(() => {
    return decodeDesignFromParams(new URLSearchParams(searchParams.toString()));
  }, [searchParams]);

  const [design, setDesign] = useState<CustomDesignState>(initialState);
  const [history, setHistory] = useState<CustomDesignState[]>([]);
  const [future, setFuture] = useState<CustomDesignState[]>([]);
  const [activeTab, setActiveTab] = useState<InspectorTab>("colours");
  const [activeZone, setActiveZone] = useState<ZoneId>("primary");
  const [presetIdx, setPresetIdx] = useState(0);
  const [batchPreviewIdx, setBatchPreviewIdx] = useState(0);

  const [showTextFineTune, setShowTextFineTune] = useState(false);
  const [showMakerNote, setShowMakerNote] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);
  const [soundOn, setSoundOn] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [processingImg, setProcessingImg] = useState(false);

  const product: CustomProduct = useMemo(
    () => getProductById(design.productId),
    [design.productId]
  );

  useEffect(() => {
    setSoundOn(isSoundEnabled());
    listDrafts().then(setDrafts);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2400);
  }, []);

  const commitState = useCallback(
    (updater: (prev: CustomDesignState) => CustomDesignState, recordHistory = true) => {
      setDesign((prev) => {
        const next = updater(prev);
        if (recordHistory) {
          setHistory((h) => [...h.slice(-24), prev]);
          setFuture([]);
        }
        return next;
      });
    },
    []
  );

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [design, ...f]);
    setDesign(previous);
    playSwatchTick();
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, design]);
    setDesign(next);
    playSwatchTick();
  };

  const handleSelectProduct = (pid: ProductId) => {
    const target = getProductById(pid);
    commitState(() => createDefaultState(target));
    setPresetIdx(0);
    setActiveZone("primary");
    playPressStamp();
  };

  const handleSurpriseMe = () => {
    const nextIdx = (presetIdx + 1) % product.presets.length;
    const p = product.presets[nextIdx];
    setPresetIdx(nextIdx);
    commitState((prev) => ({
      ...prev,
      materialId: p.materialId,
      zones: { ...p.zones },
      text: p.text,
      textLine2: p.textLine2 ?? "",
      fontId: p.fontId,
      techniqueId: p.techniqueId,
      inkHex: p.inkHex,
    }));
    playPressStamp();
    showToast(`Applied "${p.name}" preset`);
  };

  const activeTechnique =
    product.techniques.find((t) => t.id === design.techniqueId) ?? product.techniques[0];
  const effectiveArtworkInk = activeTechnique.fixedInkHex ?? design.inkHex;

  const reprocessArtwork = useCallback(
    async (
      rawUrl: string,
      removeWhiteBg: boolean,
      stencilMode: boolean,
      inkHex: string
    ) => {
      setProcessingImg(true);
      const res = await processReferenceImage(rawUrl, {
        removeWhiteBg,
        stencilMode,
        inkHex,
      });
      setProcessingImg(false);
      return res;
    },
    []
  );

  const handleArtworkSelected = async (rawUrl: string, fileName: string) => {
    const processed = await reprocessArtwork(
      rawUrl,
      design.artworkRemoveBg,
      design.artworkStencil,
      effectiveArtworkInk
    );
    commitState((prev) => ({
      ...prev,
      artworkRawDataUrl: rawUrl,
      artworkDataUrl: processed.dataUrl,
      artworkName: fileName,
      artworkNaturalW: processed.width,
      artworkNaturalH: processed.height,
      techniqueId:
        prev.techniqueId === "none" && product.techniques[1]
          ? product.techniques[1].id
          : prev.techniqueId,
    }));
    playPressStamp();
    showToast(`Loaded "${fileName}"`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        handleArtworkSelected(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const toggleRemoveBg = async () => {
    const nextFlag = !design.artworkRemoveBg;
    if (design.artworkRawDataUrl) {
      const res = await reprocessArtwork(
        design.artworkRawDataUrl,
        nextFlag,
        design.artworkStencil,
        effectiveArtworkInk
      );
      commitState((prev) => ({
        ...prev,
        artworkRemoveBg: nextFlag,
        artworkDataUrl: res.dataUrl,
      }));
    } else {
      commitState((prev) => ({ ...prev, artworkRemoveBg: nextFlag }));
    }
    playSwatchTick();
  };

  const toggleStencilMode = async () => {
    const nextFlag = !design.artworkStencil;
    if (design.artworkRawDataUrl) {
      const res = await reprocessArtwork(
        design.artworkRawDataUrl,
        design.artworkRemoveBg,
        nextFlag,
        effectiveArtworkInk
      );
      commitState((prev) => ({
        ...prev,
        artworkStencil: nextFlag,
        artworkDataUrl: res.dataUrl,
      }));
    } else {
      commitState((prev) => ({ ...prev, artworkStencil: nextFlag }));
    }
    playSwatchTick();
  };

  const batchNames = useMemo(
    () => (design.batchEnabled ? parseBatchNames(design.batchNamesRaw) : []),
    [design.batchEnabled, design.batchNamesRaw]
  );

  const stageDesign: CustomDesignState = useMemo(() => {
    if (design.batchEnabled && batchNames.length > 0) {
      const safeIdx = batchPreviewIdx % batchNames.length;
      return {
        ...design,
        text: batchNames[safeIdx],
      };
    }
    return design;
  }, [design, batchNames, batchPreviewIdx]);

  const price = useMemo(
    () => calculatePrice(product, design),
    [product, design]
  );

  const primarySwatch =
    product.zones[0].swatches.find((s) => s.id === design.zones.primary) ??
    product.zones[0].swatches[0];

  const contrastCheck = checkContrastSafety(
    primarySwatch.hex,
    effectiveArtworkInk,
    design.techniqueId
  );

  const dpiReport = computePrintDpi(
    design.artworkNaturalW,
    design.artworkNaturalH,
    product.printZoneMm.width,
    design.artworkScale
  );

  const handleShareLink = async () => {
    const qs = encodeDesignToQuery(design);
    const shareUrl = `${window.location.origin}/studio?${qs}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Shareable studio link copied!");
    } catch {
      window.history.replaceState(null, "", `?${qs}`);
      showToast("URL updated with your configuration!");
    }
    playSwatchTick();
  };

  const handleSaveDraft = async () => {
    const thumb = captureCanvasThumbnail(canvasRef.current, 280);
    const mat =
      product.materials.find((m) => m.id === design.materialId) ?? product.materials[0];
    const draft: SavedDraft = {
      id: `draft-${Date.now()}`,
      title: `${product.name.split(" ")[0]} · ${primarySwatch.name}`,
      updatedAt: Date.now(),
      unitPriceCents: price.unitPriceCents,
      previewThumbDataUrl: thumb ?? undefined,
      state: { ...design },
    };
    await saveDraft(draft);
    const updated = await listDrafts();
    setDrafts(updated);
    playPressStamp();
    showToast(`Saved "${draft.title}" (${mat.name})`);
  };

  const handleDownloadProof = async () => {
    const id = await downloadProductionProofPng({
      product,
      state: stageDesign,
      price,
      canvasEl: canvasRef.current,
      dpiLabel: dpiReport.label,
    });
    playPressStamp();
    showToast(`Exported Production Proof ${id}.png`);
  };

  const handleAddToBag = async () => {
    const thumb = captureCanvasThumbnail(canvasRef.current, 260);
    const mat =
      product.materials.find((m) => m.id === design.materialId) ?? product.materials[0];
    const zoneSummary = product.zones
      .map((z) => {
        const sw = z.swatches.find((s) => s.id === design.zones[z.id]) ?? z.swatches[0];
        return `${z.label}: ${sw.name}`;
      })
      .join(" · ");

    addToBag({
      id: `bag-${Date.now()}`,
      proofId: generateProofId(),
      productId: product.id,
      productName: product.name,
      materialName: mat.name,
      zoneSummary,
      techniqueName: activeTechnique.name,
      previewThumbDataUrl: thumb,
      state: { ...design },
      price,
      addedAt: Date.now(),
    });
    playPressStamp();
  };

  const openTourAt = (stepIdx: number) => {
    const clamped = Math.max(0, Math.min(STUDIO_TOUR_STEPS.length - 1, stepIdx));
    setTourStep(clamped);
    setActiveTab(STUDIO_TOUR_STEPS[clamped].tab);
    setTourOpen(true);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playSwatchTick();
  };

  const tabConfig: Array<{
    id: InspectorTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: "colours", label: "Colours", icon: <Palette className="w-3.5 h-3.5" /> },
    { id: "material", label: "Material", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: "text", label: "Text", icon: <Type className="w-3.5 h-3.5" /> },
    { id: "artwork", label: "Artwork", icon: <ImagePlus className="w-3.5 h-3.5" /> },
    { id: "summary", label: "Batch", icon: <Users className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-3 sm:px-6 pt-3 sm:pt-6 pb-24 lg:pb-10 space-y-3 sm:space-y-4">
      {/* Compact Single-Row Studio Action Bar */}
      <div className="cf-card rounded-2xl px-2.5 sm:px-3.5 py-2 flex items-center justify-between gap-2 relative">
        {/* Scrollable Product Selector */}
        <div className="cf-no-scrollbar flex items-center gap-1.5 overflow-x-auto min-w-0 flex-1 pr-1">
          {CUSTOM_PRODUCTS.map((item) => {
            const active = item.id === product.id;
            const shortLabel =
              item.id === "hydra-bottle"
                ? "Bottle"
                : item.id === "atelier-leather-pouch"
                ? "Pouch"
                : item.id === "studio-heavyweight-hoodie"
                ? "Hoodie"
                : item.id === "atelier-structured-cap"
                ? "Cap"
                : "Tote";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectProduct(item.id)}
                className={`h-8 px-2.5 sm:px-3 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors border shrink-0 ${
                  active
                    ? "bg-[var(--cf-ink)] text-[var(--cf-bg)] border-[var(--cf-ink)]"
                    : "bg-[var(--cf-subtle)] text-[var(--cf-muted)] border-transparent hover:text-[var(--cf-ink)]"
                }`}
              >
                {item.category === "Fashion" && (
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--cf-amber)] mr-1.5 align-middle" />
                )}
                {shortLabel}
              </button>
            );
          })}
        </div>

        {/* Desktop Full Actions */}
        <div className="hidden lg:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            aria-label="Undo"
            className="h-8 w-8 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-ink)] disabled:opacity-40 inline-flex items-center justify-center cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            aria-label="Redo"
            className="h-8 w-8 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-ink)] disabled:opacity-40 inline-flex items-center justify-center cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="h-8 px-2.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-amber)] text-xs font-semibold text-[var(--cf-ink)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5 text-[var(--cf-amber)]" />
            <span>Surprise Me</span>
          </button>
          <button
            type="button"
            onClick={() => openTourAt(0)}
            className="h-8 px-2.5 rounded-lg bg-[var(--cf-amber)] text-[#111827] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer cf-btn-tactile"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>How to Use</span>
          </button>
          <button
            type="button"
            onClick={() => {
              listDrafts().then(setDrafts);
              setDraftsOpen(true);
            }}
            className="h-8 px-2.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-cobalt)] text-xs font-semibold text-[var(--cf-ink)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" />
            <span>Drafts ({drafts.length})</span>
          </button>
          <button
            type="button"
            onClick={handleShareLink}
            aria-label="Share link"
            className="h-8 px-2.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-cobalt)] text-xs font-medium text-[var(--cf-ink)] inline-flex items-center gap-1 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadProof}
            className="h-8 px-2.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-cobalt)] text-xs font-medium text-[var(--cf-ink)] inline-flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" />
            <span>Proof</span>
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundOn ? "Mute studio audio" : "Enable studio audio"}
            className="h-8 w-8 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-muted)] hover:text-[var(--cf-ink)] inline-flex items-center justify-center cursor-pointer"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Mobile Compact Actions (Guide + More Menu) */}
        <div className="flex lg:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => openTourAt(0)}
            aria-label="How to Use"
            className="h-8 px-2.5 rounded-lg bg-[var(--cf-amber)] text-[#111827] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Guide</span>
          </button>
          <button
            type="button"
            onClick={() => setMoreMenuOpen((v) => !v)}
            aria-label="More studio actions"
            className="h-8 w-8 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-ink)] inline-flex items-center justify-center cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile More Popover */}
        {moreMenuOpen && (
          <div className="lg:hidden absolute right-2 top-12 z-40 w-56 cf-card rounded-2xl p-2 space-y-1 shadow-xl">
            <div className="flex gap-1 pb-1 border-b border-[var(--cf-border)]">
              <button
                type="button"
                onClick={() => {
                  handleUndo();
                  setMoreMenuOpen(false);
                }}
                disabled={history.length === 0}
                className="flex-1 h-9 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1 bg-[var(--cf-subtle)] disabled:opacity-40"
              >
                <Undo2 className="w-3.5 h-3.5" /> Undo
              </button>
              <button
                type="button"
                onClick={() => {
                  handleRedo();
                  setMoreMenuOpen(false);
                }}
                disabled={future.length === 0}
                className="flex-1 h-9 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1 bg-[var(--cf-subtle)] disabled:opacity-40"
              >
                <Redo2 className="w-3.5 h-3.5" /> Redo
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                handleSurpriseMe();
                setMoreMenuOpen(false);
              }}
              className="w-full h-9 px-3 rounded-lg text-xs font-medium text-left hover:bg-[var(--cf-subtle)] flex items-center gap-2"
            >
              <Wand2 className="w-3.5 h-3.5 text-[var(--cf-amber)]" /> Surprise Me Preset
            </button>
            <button
              type="button"
              onClick={() => {
                listDrafts().then(setDrafts);
                setDraftsOpen(true);
                setMoreMenuOpen(false);
              }}
              className="w-full h-9 px-3 rounded-lg text-xs font-medium text-left hover:bg-[var(--cf-subtle)] flex items-center gap-2"
            >
              <BookmarkCheck className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" /> Saved Drafts ({drafts.length})
            </button>
            <button
              type="button"
              onClick={() => {
                handleShareLink();
                setMoreMenuOpen(false);
              }}
              className="w-full h-9 px-3 rounded-lg text-xs font-medium text-left hover:bg-[var(--cf-subtle)] flex items-center gap-2"
            >
              <Share2 className="w-3.5 h-3.5" /> Copy Share Link
            </button>
            <button
              type="button"
              onClick={() => {
                handleDownloadProof();
                setMoreMenuOpen(false);
              }}
              className="w-full h-9 px-3 rounded-lg text-xs font-medium text-left hover:bg-[var(--cf-subtle)] flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" /> Download Proof PNG
            </button>
            <button
              type="button"
              onClick={() => {
                toggleSound();
                setMoreMenuOpen(false);
              }}
              className="w-full h-9 px-3 rounded-lg text-xs font-medium text-left hover:bg-[var(--cf-subtle)] flex items-center gap-2"
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" /> : <VolumeX className="w-3.5 h-3.5" />}
              Sound: {soundOn ? "On" : "Off"}
            </button>
          </div>
        )}
      </div>

      {toastMsg && (
        <div className="rounded-xl bg-[#111827] dark:bg-[var(--cf-cobalt)] text-white px-4 py-2 text-xs font-medium flex items-center gap-2 shadow-md">
          <Check className="w-4 h-4 text-[var(--cf-amber)] dark:text-white shrink-0" />
          <span className="truncate">{toastMsg}</span>
        </div>
      )}

      {/* Main Split Workbench: Sticky Preview stays in view on Mobile AND Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
        {/* Left: Live Product Preview Stage */}
        <div className="lg:col-span-7 min-w-0 sticky top-[68px] z-20 lg:top-[82px] space-y-2.5 bg-[var(--cf-bg)] pb-1.5 pt-1 lg:pt-0 lg:bg-transparent lg:pb-0">
          <ProductPreviewStage
            product={product}
            state={stageDesign}
            canvasRef={canvasRef}
            onUpdatePosition={(target, xPct, yPct) => {
              commitState(
                (prev) =>
                  target === "text"
                    ? { ...prev, textX: xPct, textY: yPct }
                    : { ...prev, artworkX: xPct, artworkY: yPct },
                false
              );
            }}
          />

          {design.batchEnabled && batchNames.length > 0 && (
            <div className="cf-card rounded-2xl p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2 border-[var(--cf-cobalt)]">
              <div className="flex items-center gap-2 text-xs">
                <Users className="w-3.5 h-3.5 text-[var(--cf-cobalt)]" />
                <span className="font-mono font-bold text-[var(--cf-cobalt)]">
                  {batchNames[batchPreviewIdx % batchNames.length]}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {batchNames.slice(0, 4).map((name, idx) => (
                  <button
                    key={`${name}-${idx}`}
                    type="button"
                    onClick={() => setBatchPreviewIdx(idx)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer border ${
                      batchPreviewIdx % batchNames.length === idx
                        ? "bg-[var(--cf-cobalt)] text-white border-[var(--cf-cobalt)]"
                        : "bg-[var(--cf-subtle)] text-[var(--cf-muted)] border-[var(--cf-border)]"
                    }`}
                  >
                    {name.slice(0, 8)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Clean 5-Tab Control Panel */}
        <div className="lg:col-span-5 min-w-0 max-w-full space-y-4">
          <div className="cf-card rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 space-y-4">
            {/* Compact Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[var(--cf-cobalt)] font-semibold">
                  {product.category}
                </span>
                <h1
                  className="text-lg sm:text-2xl font-bold tracking-[-0.025em] text-[var(--cf-ink)] truncate"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {product.name}
                </h1>
              </div>
              <span className="cf-tabular text-lg sm:text-xl font-bold text-[var(--cf-cobalt)] shrink-0">
                {formatMoney(price.unitPriceCents)}
              </span>
            </div>

            {/* 5-Tab Selector */}
            <div className="grid grid-cols-5 gap-1 p-1 rounded-xl sm:rounded-2xl bg-[var(--cf-subtle)] border border-[var(--cf-border)]">
              {tabConfig.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      playSwatchTick();
                    }}
                    className={`min-h-[42px] py-1.5 px-1 rounded-lg sm:rounded-xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 text-[10px] sm:text-xs font-semibold cursor-pointer transition-all ${
                      active
                        ? "bg-[var(--cf-surface)] text-[var(--cf-ink)] shadow-2xs"
                        : "text-[var(--cf-muted)] hover:text-[var(--cf-ink)]"
                    }`}
                  >
                    <span className={active ? "text-[var(--cf-cobalt)]" : ""}>{tab.icon}</span>
                    <span className="truncate max-w-full">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB: COLOURS */}
            {activeTab === "colours" && (
              <div className="space-y-3.5">
                <div className="flex flex-wrap gap-1.5">
                  {product.zones.map((zone) => {
                    const active = activeZone === zone.id;
                    const chosen =
                      zone.swatches.find((s) => s.id === design.zones[zone.id]) ??
                      zone.swatches[0];
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => setActiveZone(zone.id)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                          active
                            ? "border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)] text-[var(--cf-cobalt)]"
                            : "border-[var(--cf-border)] bg-[var(--cf-bg)] text-[var(--cf-muted)]"
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/20"
                          style={{ backgroundColor: chosen.hex }}
                        />
                        {zone.label}
                      </button>
                    );
                  })}
                </div>

                {product.zones
                  .filter((z) => z.id === activeZone)
                  .map((zone) => (
                    <div key={zone.id} className="grid grid-cols-2 gap-2">
                      {zone.swatches.map((sw) => {
                        const selected = design.zones[zone.id] === sw.id;
                        return (
                          <button
                            key={sw.id}
                            type="button"
                            onClick={() => {
                              commitState((prev) => ({
                                ...prev,
                                zones: { ...prev.zones, [zone.id]: sw.id },
                              }));
                              playSwatchTick();
                            }}
                            className={`min-h-[46px] p-2.5 rounded-xl border flex items-center gap-2.5 text-left cursor-pointer transition-all ${
                              selected
                                ? "border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)]/40 ring-1 ring-[var(--cf-cobalt)]"
                                : "border-[var(--cf-border)] bg-[var(--cf-bg)] hover:border-[var(--cf-border-strong)]"
                            }`}
                          >
                            <span
                              className="w-6 h-6 rounded-lg border border-black/15 shrink-0"
                              style={{ backgroundColor: sw.hex }}
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[var(--cf-ink)] truncate">
                                {sw.name}
                              </p>
                              {sw.finishTag && (
                                <p className="text-[10px] font-mono text-[var(--cf-amber)] font-semibold">
                                  {sw.finishTag}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}

                <div className="pt-2 border-t border-[var(--cf-border)] flex flex-wrap gap-1.5">
                  {product.presets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        commitState((prev) => ({
                          ...prev,
                          zones: { ...p.zones },
                        }));
                        playSwatchTick();
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] hover:border-[var(--cf-cobalt)] text-xs font-medium text-[var(--cf-ink)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-[var(--cf-amber)]" />
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: MATERIAL */}
            {activeTab === "material" && (
              <div className="space-y-2.5">
                {product.materials.map((mat) => {
                  const selected = mat.id === design.materialId;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => {
                        commitState((prev) => ({ ...prev, materialId: mat.id }));
                        playSwatchTick();
                      }}
                      className={`w-full text-left p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        selected
                          ? "border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)]/45 ring-1 ring-[var(--cf-cobalt)]"
                          : "border-[var(--cf-border)] bg-[var(--cf-bg)] hover:border-[var(--cf-border-strong)]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-8 h-8 rounded-xl border border-black/15 shrink-0"
                          style={{ backgroundColor: mat.swatchHex }}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--cf-ink)] truncate">
                            {mat.name}
                          </p>
                          <p className="text-xs text-[var(--cf-muted)] truncate">
                            {mat.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="cf-tabular text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-[var(--cf-surface)] border border-[var(--cf-border)] text-[var(--cf-ink)] shrink-0">
                        {mat.deltaCents === 0 ? "Included" : `+${formatMoney(mat.deltaCents)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB: TEXT & TECHNIQUE */}
            {activeTab === "text" && (
              <div className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[var(--cf-muted)] mb-1">
                    Custom Text / Monogram
                  </label>
                  <input
                    type="text"
                    maxLength={22}
                    value={design.text}
                    onChange={(e) =>
                      commitState((prev) => ({ ...prev, text: e.target.value }))
                    }
                    placeholder="e.g. M.A. or STUDIO"
                    className="w-full h-11 px-3 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-bg)] text-sm text-[var(--cf-ink)] focus:outline-none focus:border-[var(--cf-cobalt)]"
                  />
                </div>

                {/* Technique Selector */}
                <div className="grid grid-cols-2 gap-2">
                  {product.techniques.map((t) => {
                    const active = design.techniqueId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          commitState((prev) => ({
                            ...prev,
                            techniqueId: t.id,
                            inkHex: t.fixedInkHex ?? prev.inkHex,
                          }));
                          playPressStamp();
                        }}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                          active
                            ? "border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)]/45"
                            : "border-[var(--cf-border)] bg-[var(--cf-bg)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold text-[var(--cf-ink)] truncate">
                            {t.name}
                          </span>
                          <span className="cf-tabular text-[11px] font-mono text-[var(--cf-cobalt)] font-semibold shrink-0">
                            {t.deltaCents === 0 ? "$0" : `+${formatMoney(t.deltaCents)}`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Font Pairing */}
                <div className="grid grid-cols-2 gap-2">
                  {TEXT_FONTS.map((f) => {
                    const active = design.fontId === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          commitState((prev) => ({
                            ...prev,
                            fontId: f.id as FontChoiceId,
                          }));
                          playSwatchTick();
                        }}
                        className={`p-2 rounded-xl border text-left cursor-pointer transition-all ${
                          active
                            ? "border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)]/45"
                            : "border-[var(--cf-border)] bg-[var(--cf-bg)]"
                        }`}
                      >
                        <p
                          className="text-sm font-bold text-[var(--cf-ink)]"
                          style={{ fontFamily: f.cssFamily }}
                        >
                          {f.sample}
                        </p>
                        <p className="text-[11px] text-[var(--cf-muted)]">{f.name}</p>
                      </button>
                    );
                  })}
                </div>

                {!activeTechnique.fixedInkHex && activeTechnique.id !== "none" && (
                  <div className="flex flex-wrap gap-2">
                    {product.textInkPalette.map((ink) => (
                      <button
                        key={ink.id}
                        type="button"
                        onClick={() => {
                          commitState((prev) => ({ ...prev, inkHex: ink.hex }));
                          playSwatchTick();
                        }}
                        className={`h-9 px-2.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                          design.inkHex === ink.hex
                            ? "border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)] text-[var(--cf-ink)]"
                            : "border-[var(--cf-border)] bg-[var(--cf-bg)] text-[var(--cf-muted)]"
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20"
                          style={{ backgroundColor: ink.hex }}
                        />
                        {ink.name}
                      </button>
                    ))}
                  </div>
                )}

                {contrastCheck.lowContrast && (
                  <div className="rounded-xl bg-[var(--cf-amber-soft)] border border-[var(--cf-amber)]/50 px-3 py-2 text-xs text-[var(--cf-ink)] flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-[var(--cf-amber)] shrink-0 mt-0.5" />
                    <span>
                      Low contrast ({contrastCheck.ratio}:1) on {primarySwatch.name}. Pick a lighter ink or Foil/Laser.
                    </span>
                  </div>
                )}

                {/* Collapsible Advanced Text Options */}
                <button
                  type="button"
                  onClick={() => setShowTextFineTune((v) => !v)}
                  className="text-xs font-semibold text-[var(--cf-cobalt)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{showTextFineTune ? "Hide" : "Add"} second line &amp; size/angle</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showTextFineTune ? "rotate-180" : ""}`} />
                </button>

                {showTextFineTune && (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-[var(--cf-muted)] mb-1">
                        Line 2 (+$4 Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={22}
                        value={design.textLine2}
                        onChange={(e) =>
                          commitState((prev) => ({ ...prev, textLine2: e.target.value }))
                        }
                        placeholder="e.g. EST. 2026"
                        className="w-full h-10 px-3 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-bg)] text-sm text-[var(--cf-ink)] focus:outline-none focus:border-[var(--cf-cobalt)]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs text-[var(--cf-muted)] space-y-1">
                        <span className="flex justify-between font-mono text-[11px]">
                          <span>SIZE</span>
                          <span>{design.textSize}px</span>
                        </span>
                        <input
                          type="range"
                          min={14}
                          max={40}
                          value={design.textSize}
                          onChange={(e) =>
                            commitState(
                              (prev) => ({ ...prev, textSize: Number(e.target.value) }),
                              false
                            )
                          }
                          className="w-full accent-[var(--cf-cobalt)]"
                        />
                      </label>
                      <label className="text-xs text-[var(--cf-muted)] space-y-1">
                        <span className="flex justify-between font-mono text-[11px]">
                          <span>ANGLE</span>
                          <span>{design.textRotation}°</span>
                        </span>
                        <input
                          type="range"
                          min={-25}
                          max={25}
                          value={design.textRotation}
                          onChange={(e) =>
                            commitState(
                              (prev) => ({ ...prev, textRotation: Number(e.target.value) }),
                              false
                            )
                          }
                          className="w-full accent-[var(--cf-cobalt)]"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: ARTWORK & REFERENCE PREP */}
            {activeTab === "artwork" && (
              <div className="space-y-3.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-2xl border-2 border-dashed border-[var(--cf-border-strong)] hover:border-[var(--cf-cobalt)] bg-[var(--cf-bg)] p-3.5 text-center space-y-1.5 cursor-pointer transition-colors"
                >
                  <ImagePlus className="w-5 h-5 text-[var(--cf-cobalt)] mx-auto" />
                  <p className="text-xs sm:text-sm font-semibold text-[var(--cf-ink)]">
                    {design.artworkName
                      ? `Loaded: ${design.artworkName}`
                      : "Tap to Upload Logo or Reference Image"}
                  </p>
                  <p className="text-[11px] text-[var(--cf-muted)]">
                    PNG, JPG, SVG · Auto white-BG strip &amp; live DPI
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {SAMPLE_EMBLEMS.map((emb) => (
                    <button
                      key={emb.id}
                      type="button"
                      onClick={() => handleArtworkSelected(emb.dataUrl, `${emb.name}.svg`)}
                      className="p-2 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-bg)] hover:border-[var(--cf-cobalt)] flex flex-col items-center gap-1 cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={emb.dataUrl}
                        alt={emb.name}
                        className="w-8 h-8 rounded-lg object-contain bg-white border border-[var(--cf-border)]"
                      />
                      <span className="text-[11px] font-medium text-[var(--cf-ink)] truncate max-w-full">
                        {emb.name}
                      </span>
                    </button>
                  ))}
                </div>

                {design.artworkDataUrl && (
                  <div className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg)] p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold ${
                          dpiReport.status === "low"
                            ? "bg-[var(--cf-amber)] text-[#111827]"
                            : "bg-[var(--cf-cobalt-soft)] text-[var(--cf-cobalt)]"
                        }`}
                      >
                        {processingImg ? "Processing..." : dpiReport.label}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          commitState((prev) => ({
                            ...prev,
                            artworkDataUrl: null,
                            artworkRawDataUrl: null,
                            artworkName: null,
                          }))
                        }
                        className="text-xs text-red-500 font-medium cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--cf-subtle)]">
                      {(
                        [
                          ["on-product", "On Product"],
                          ["reference-only", "Reference Note"],
                        ] as const
                      ).map(([mode, label]) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() =>
                            commitState((prev) => ({ ...prev, artworkMode: mode }))
                          }
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                            design.artworkMode === mode
                              ? "bg-[var(--cf-surface)] text-[var(--cf-ink)] shadow-2xs"
                              : "text-[var(--cf-muted)]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={toggleRemoveBg}
                        className={`h-9 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                          design.artworkRemoveBg
                            ? "border-[var(--cf-cobalt)] bg-[var(--cf-cobalt-soft)] text-[var(--cf-cobalt)]"
                            : "border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-muted)]"
                        }`}
                      >
                        {design.artworkRemoveBg ? "✓ White BG Stripped" : "Strip White BG"}
                      </button>

                      <button
                        type="button"
                        onClick={toggleStencilMode}
                        className={`h-9 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                          design.artworkStencil
                            ? "border-[var(--cf-amber)] bg-[var(--cf-amber-soft)] text-[var(--cf-ink)]"
                            : "border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-muted)]"
                        }`}
                      >
                        {design.artworkStencil ? "✓ Foil/Laser Stencil" : "Stencil"}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs text-[var(--cf-muted)] space-y-1">
                        <span className="flex justify-between font-mono text-[11px]">
                          <span>SCALE</span>
                          <span>{Math.round(design.artworkScale * 100)}%</span>
                        </span>
                        <input
                          type="range"
                          min={24}
                          max={92}
                          value={Math.round(design.artworkScale * 100)}
                          onChange={(e) =>
                            commitState(
                              (prev) => ({
                                ...prev,
                                artworkScale: Number(e.target.value) / 100,
                              }),
                              false
                            )
                          }
                          className="w-full accent-[var(--cf-cobalt)]"
                        />
                      </label>
                      <label className="text-xs text-[var(--cf-muted)] space-y-1">
                        <span className="flex justify-between font-mono text-[11px]">
                          <span>ANGLE</span>
                          <span>{design.artworkRotation}°</span>
                        </span>
                        <input
                          type="range"
                          min={-30}
                          max={30}
                          value={design.artworkRotation}
                          onChange={(e) =>
                            commitState(
                              (prev) => ({
                                ...prev,
                                artworkRotation: Number(e.target.value),
                              }),
                              false
                            )
                          }
                          className="w-full accent-[var(--cf-cobalt)]"
                        />
                      </label>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowMakerNote((v) => !v)}
                  className="text-xs font-semibold text-[var(--cf-cobalt)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{showMakerNote ? "Hide" : "Add"} workshop reference note</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMakerNote ? "rotate-180" : ""}`} />
                </button>

                {showMakerNote && (
                  <textarea
                    rows={2}
                    maxLength={140}
                    value={design.makerNote}
                    onChange={(e) =>
                      commitState((prev) => ({ ...prev, makerNote: e.target.value }))
                    }
                    placeholder="Optional note (e.g. 'Trace outer crest only, center 15mm above seam')"
                    className="w-full p-2.5 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-bg)] text-xs text-[var(--cf-ink)] focus:outline-none focus:border-[var(--cf-cobalt)]"
                  />
                )}
              </div>
            )}

            {/* TAB: BATCH & QUEUE */}
            {activeTab === "summary" && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg)] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[var(--cf-ink)]">
                        Team / Event Multi-Name Batch
                      </p>
                      <p className="text-[11px] text-[var(--cf-muted)]">
                        5+ units = 10% off · 10+ units = 15% off
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        commitState((prev) => ({
                          ...prev,
                          batchEnabled: !prev.batchEnabled,
                          batchNamesRaw:
                            prev.batchNamesRaw ||
                            "M. Akinlade\nT. Okafor\nA. Bello\nS. Mensah\nD. Adeyemi",
                        }));
                        playSwatchTick();
                      }}
                      className={`h-8 px-3 rounded-full text-xs font-semibold cursor-pointer ${
                        design.batchEnabled
                          ? "bg-[var(--cf-cobalt)] text-white"
                          : "bg-[var(--cf-surface)] border border-[var(--cf-border)] text-[var(--cf-muted)]"
                      }`}
                    >
                      {design.batchEnabled ? "Active" : "Enable"}
                    </button>
                  </div>

                  {design.batchEnabled ? (
                    <div className="space-y-1.5">
                      <textarea
                        rows={3}
                        value={design.batchNamesRaw}
                        onChange={(e) =>
                          commitState((prev) => ({
                            ...prev,
                            batchNamesRaw: e.target.value,
                          }))
                        }
                        placeholder="One recipient name per line..."
                        className="w-full p-2.5 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] text-xs font-mono text-[var(--cf-ink)]"
                      />
                      <p className="text-[11px] font-mono text-[var(--cf-cobalt)]">
                        {batchNames.length} units queued
                        {price.discountPercent > 0
                          ? ` · -${price.discountPercent}% discount applied`
                          : ""}
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-[var(--cf-muted)]">Quantity</span>
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            commitState((prev) => ({
                              ...prev,
                              quantity: Math.max(1, prev.quantity - 1),
                            }))
                          }
                          className="w-9 h-9 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-sm font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="cf-tabular text-sm font-bold w-6 text-center">
                          {design.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            commitState((prev) => ({
                              ...prev,
                              quantity: Math.min(50, prev.quantity + 1),
                            }))
                          }
                          className="w-9 h-9 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-sm font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <label className="rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-bg)] p-3 flex items-center justify-between gap-2 cursor-pointer">
                  <div>
                    <p className="text-xs font-semibold text-[var(--cf-ink)]">
                      48h Priority Craft Queue
                    </p>
                    <p className="text-[11px] text-[var(--cf-muted)]">
                      Ships in 2 business days
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="cf-tabular text-xs font-mono font-semibold text-[var(--cf-amber)]">
                      +$15.00
                    </span>
                    <input
                      type="checkbox"
                      checked={design.rushProduction}
                      onChange={(e) =>
                        commitState((prev) => ({
                          ...prev,
                          rushProduction: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-[var(--cf-cobalt)]"
                    />
                  </div>
                </label>

                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="w-full h-10 px-4 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] hover:border-[var(--cf-cobalt)] text-xs font-semibold text-[var(--cf-ink)] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookmarkCheck className="w-4 h-4 text-[var(--cf-cobalt)]" />
                  Save Current Build to Drafts
                </button>
              </div>
            )}
          </div>

          {/* Itemized Dynamic Pricing Ledger */}
          <div ref={ledgerRef} className="cf-card rounded-2xl sm:rounded-3xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-[var(--cf-muted)] font-semibold">
                Price Breakdown
              </span>
              {price.discountPercent > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[var(--cf-amber)] text-[#111827] text-[11px] font-mono font-bold">
                  -{price.discountPercent}% TIER APPLIED
                </span>
              )}
            </div>

            <ul className="space-y-1.5 text-xs">
              {price.items.map((line) => (
                <li
                  key={line.id}
                  className="flex items-center justify-between gap-2 text-[var(--cf-body)]"
                >
                  <span className="truncate">
                    <strong className="font-semibold text-[var(--cf-ink)]">
                      {line.label}
                    </strong>{" "}
                    <span className="text-[var(--cf-muted)]">· {line.detail}</span>
                  </span>
                  <span className="cf-tabular font-mono font-semibold text-[var(--cf-ink)] shrink-0">
                    {formatMoney(line.amountCents)}
                  </span>
                </li>
              ))}
              {price.discountCents > 0 && (
                <li className="flex items-center justify-between gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Bulk Roster Savings ({price.effectiveQuantity} units)</span>
                  <span className="cf-tabular font-mono">{formatMoney(-price.discountCents)}</span>
                </li>
              )}
            </ul>

            <div className="hidden lg:flex pt-3 border-t border-[var(--cf-border)] items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono text-[var(--cf-muted)]">
                  TOTAL ({price.effectiveQuantity} UNIT{price.effectiveQuantity > 1 ? "S" : ""})
                </p>
                <p
                  className="cf-tabular text-2xl font-bold text-[var(--cf-ink)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {formatMoney(price.totalCents)}
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddToBag}
                className="h-12 px-5 rounded-2xl bg-[var(--cf-cobalt)] hover:bg-[var(--cf-cobalt-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-md cf-btn-tactile cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add Custom Build</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Persistent Mobile Sticky Bottom Checkout Bar (Always Thumb-Reachable, Solid Surface) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--cf-border)] bg-[var(--cf-surface)] shadow-[0_-10px_28px_rgba(15,23,42,0.08)] dark:shadow-[0_-10px_28px_rgba(0,0,0,0.45)] px-4 py-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => ledgerRef.current?.scrollIntoView({ behavior: "smooth" })}
          className="text-left min-w-0"
        >
          <p className="text-[10px] font-mono text-[var(--cf-muted)] uppercase">
            Total · {price.effectiveQuantity} {price.effectiveQuantity > 1 ? "units" : "unit"}
          </p>
          <p
            className="cf-tabular text-lg font-bold text-[var(--cf-ink)] leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {formatMoney(price.totalCents)}
          </p>
        </button>

        <button
          type="button"
          onClick={handleAddToBag}
          className="h-11 px-5 rounded-xl bg-[var(--cf-cobalt)] hover:bg-[var(--cf-cobalt-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-md cf-btn-tactile cursor-pointer shrink-0"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Add to Bag</span>
        </button>
      </div>

      <StudioGuidedTour
        open={tourOpen}
        stepIndex={tourStep}
        onSelectStep={openTourAt}
        onClose={() => setTourOpen(false)}
      />

      <DraftsCompareModal
        open={draftsOpen}
        drafts={drafts}
        onClose={() => setDraftsOpen(false)}
        onLoadDraft={(d) => {
          commitState(() => d.state);
          showToast(`Loaded "${d.title}"`);
        }}
        onDeleteDraft={async (id) => {
          await deleteDraft(id);
          setDrafts(await listDrafts());
        }}
      />
    </div>
  );
}
