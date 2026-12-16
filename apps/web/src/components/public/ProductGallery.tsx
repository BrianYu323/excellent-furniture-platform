"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { ArchitecturalPlaceholder } from "./ArchitecturalPlaceholder";

interface ProductGalleryProps {
  imageUrls: string[];
  title: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;
const WHEEL_ZOOM_STEP = 0.25;

export function ProductGallery({ imageUrls, title }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null,
  );
  const movedRef = useRef(false);
  const mainFrameRef = useRef<HTMLDivElement | null>(null);
  const lightboxFrameRef = useRef<HTMLDivElement | null>(null);

  const activeUrl = imageUrls[selectedIndex] ?? imageUrls[0] ?? null;

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const selectImage = useCallback(
    (index: number) => {
      setSelectedIndex(index);
      resetView();
    },
    [resetView],
  );

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(1))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(1)));
      if (next === 1) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  }, []);

  const handleWheelZoom = useCallback((e: WheelEvent) => {
    e.preventDefault();
    if (e.deltaY === 0) return;
    setZoom((prev) => {
      const delta = e.deltaY < 0 ? WHEEL_ZOOM_STEP : -WHEEL_ZOOM_STEP;
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((prev + delta).toFixed(2))));
      if (next === 1) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const el = mainFrameRef.current;
    if (!el || !activeUrl || lightboxOpen) return;
    el.addEventListener("wheel", handleWheelZoom, { passive: false });
    return () => el.removeEventListener("wheel", handleWheelZoom);
  }, [activeUrl, lightboxOpen, handleWheelZoom]);

  useEffect(() => {
    const el = lightboxFrameRef.current;
    if (!el || !lightboxOpen || !activeUrl) return;
    el.addEventListener("wheel", handleWheelZoom, { passive: false });
    return () => el.removeEventListener("wheel", handleWheelZoom);
  }, [lightboxOpen, activeUrl, handleWheelZoom]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
        resetView();
      } else if (e.key === "ArrowLeft" && imageUrls.length > 1) {
        selectImage((selectedIndex - 1 + imageUrls.length) % imageUrls.length);
      } else if (e.key === "ArrowRight" && imageUrls.length > 1) {
        selectImage((selectedIndex + 1) % imageUrls.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, imageUrls.length, selectedIndex, resetView, selectImage]);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!activeUrl) return;
    movedRef.current = false;
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!dragStartRef.current || zoom <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      movedRef.current = true;
    }
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    if (dragStartRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if not captured
      }
    }
    dragStartRef.current = null;
    setIsDragging(false);

    if (!movedRef.current && activeUrl) {
      if (zoom === 1) {
        setZoom(2);
      } else {
        resetView();
      }
    }
  }

  return (
    <div className="space-y-3">
      {/* Main Fixed Frame with Fit-Contain + Zoom Controls */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 select-none">
        {activeUrl ? (
          <>
            <div
              ref={mainFrameRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className={`flex h-full w-full items-center justify-center p-2 touch-none ${
                zoom > 1
                  ? isDragging
                    ? "cursor-grabbing"
                    : "cursor-grab"
                  : "cursor-zoom-in"
              }`}
            >
              <img
                src={activeUrl}
                alt={title}
                draggable={false}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                }}
                className={`max-h-full max-w-full object-contain ${
                  isDragging ? "" : "transition-transform duration-200 ease-out"
                }`}
              />
            </div>

            {/* Zoom & Lightbox Toolbar */}
            <div className="absolute right-3 bottom-3 z-10 flex items-center gap-1 rounded-md border border-neutral-700/80 bg-black/80 p-1 text-neutral-200 shadow-md backdrop-blur-xs">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                title="縮小 / Zoom out"
                className="rounded p-1.5 transition-colors hover:bg-neutral-800 hover:text-orange-400 disabled:opacity-40"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[44px] text-center font-mono text-[11px] font-semibold text-neutral-200">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                title="放大 / Zoom in"
                className="rounded p-1.5 transition-colors hover:bg-neutral-800 hover:text-orange-400 disabled:opacity-40"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={resetView}
                  aria-label="Reset zoom"
                  title="重設 / Reset"
                  className="rounded p-1.5 transition-colors hover:bg-neutral-800 hover:text-orange-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <div className="mx-0.5 h-4 w-px bg-neutral-700" />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Fullscreen preview"
                title="全螢幕檢視 / Fullscreen"
                className="rounded p-1.5 transition-colors hover:bg-neutral-800 hover:text-orange-400"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
          </>
        ) : (
          <ArchitecturalPlaceholder variant="product" label="產品圖片待補充 / Image Coming Soon" />
        )}
      </div>

      {/* Thumbnails */}
      {imageUrls.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
          {imageUrls.map((url, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => selectImage(idx)}
                aria-label={`View image ${idx + 1} of ${title}`}
                className={`relative aspect-[4/3] overflow-hidden rounded-md border bg-neutral-900 p-1 transition-all ${
                  isSelected
                    ? "border-orange-500 ring-2 ring-orange-500/30"
                    : "border-neutral-800 opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={url}
                  alt={`${title} view ${idx + 1}`}
                  className="h-full w-full object-contain"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && activeUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between border-b border-neutral-800 px-4 py-3 sm:px-6">
            <p className="truncate text-sm font-medium text-neutral-200">{title}</p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                className="rounded border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-200 hover:text-orange-400 disabled:opacity-40"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[48px] text-center font-mono text-xs font-semibold text-neutral-200">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                className="rounded border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-200 hover:text-orange-400 disabled:opacity-40"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={resetView}
                  aria-label="Reset zoom"
                  className="rounded border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-200 hover:text-orange-400"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  resetView();
                }}
                aria-label="Close fullscreen preview"
                className="ml-2 rounded border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-200 hover:border-orange-500/50 hover:text-orange-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 overflow-hidden select-none">
            <div
              ref={lightboxFrameRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className={`flex h-full w-full items-center justify-center p-4 touch-none sm:p-8 ${
                zoom > 1
                  ? isDragging
                    ? "cursor-grabbing"
                    : "cursor-grab"
                  : "cursor-zoom-in"
              }`}
            >
              <img
                src={activeUrl}
                alt={title}
                draggable={false}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                }}
                className={`max-h-full max-w-full object-contain ${
                  isDragging ? "" : "transition-transform duration-200 ease-out"
                }`}
              />
            </div>

            {imageUrls.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    selectImage((selectedIndex - 1 + imageUrls.length) % imageUrls.length)
                  }
                  aria-label="Previous image"
                  className="absolute top-1/2 left-4 -translate-y-1/2 rounded-full border border-neutral-700 bg-black/80 p-2.5 text-white hover:border-orange-500 hover:text-orange-400"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => selectImage((selectedIndex + 1) % imageUrls.length)}
                  aria-label="Next image"
                  className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full border border-neutral-700 bg-black/80 p-2.5 text-white hover:border-orange-500 hover:text-orange-400"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
