import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Crop,
  Loader2,
  Move,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { uploadPortfolioFile } from "@/lib/storage";

interface ImageCropModalProps {
  open: boolean;
  imageSrc: string | null;
  onOpenChange: (open: boolean) => void;
  onCropped: (uploadedUrl: string) => void;
}

const PREVIEW_SIZE = 280;
const EXPORT_SIZE = 512;

export function ImageCropModal({
  open,
  imageSrc,
  onOpenChange,
  onCropped,
}: ImageCropModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; originX: number; originY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const [imgLoaded, setImgLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isApplying, setIsApplying] = useState(false);

  const clampOffset = useCallback(
    (x: number, y: number, nextZoom: number, nextRot: number) => {
      const img = imgRef.current;
      if (!img) return { x, y };
      const isSwapped = Math.abs(nextRot % 180) === 90;
      const effW = isSwapped ? img.naturalHeight : img.naturalWidth;
      const effH = isSwapped ? img.naturalWidth : img.naturalHeight;
      const baseScale = Math.max(PREVIEW_SIZE / effW, PREVIEW_SIZE / effH);
      const renderedW = effW * baseScale * nextZoom;
      const renderedH = effH * baseScale * nextZoom;
      const maxX = Math.max(0, (renderedW - PREVIEW_SIZE) / 2);
      const maxY = Math.max(0, (renderedH - PREVIEW_SIZE) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      };
    },
    []
  );

  // Load image whenever modal opens with a new source
  useEffect(() => {
    if (!open || !imageSrc) return;
    setImgLoaded(false);
    setLoadError(null);
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });

    const img = new Image();
    if (!imageSrc.startsWith("data:") && !imageSrc.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      imgRef.current = img;
      setImgLoaded(true);
    };
    img.onerror = () => {
      setLoadError("Could not load image for cropping. Try re-uploading the photo directly.");
    };
    img.src = imageSrc;
  }, [open, imageSrc]);

  // Draw live preview canvas matching exported crop pixel-for-pixel
  const drawToCanvas = useCallback(
    (canvas: HTMLCanvasElement, size: number) => {
      const img = imgRef.current;
      const ctx = canvas.getContext("2d");
      if (!img || !ctx) return;

      canvas.width = size;
      canvas.height = size;

      const isSwapped = Math.abs(rotation % 180) === 90;
      const effW = isSwapped ? img.naturalHeight : img.naturalWidth;
      const effH = isSwapped ? img.naturalWidth : img.naturalHeight;
      const baseScale = Math.max(PREVIEW_SIZE / effW, PREVIEW_SIZE / effH);
      const ratio = size / PREVIEW_SIZE;
      const totalScale = baseScale * zoom * ratio;

      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = "#080D1A";
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.translate(size / 2 + offset.x * ratio, size / 2 + offset.y * ratio);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(totalScale, totalScale);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();
    },
    [zoom, rotation, offset]
  );

  useEffect(() => {
    if (!imgLoaded || !canvasRef.current) return;
    drawToCanvas(canvasRef.current, PREVIEW_SIZE);
  }, [imgLoaded, drawToCanvas]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!imgLoaded) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(clampOffset(dragRef.current.originX + dx, dragRef.current.originY + dy, zoom, rotation));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleZoomChange = (nextZoom: number) => {
    const clamped = Math.max(1, Math.min(3, nextZoom));
    setZoom(clamped);
    setOffset((prev) => clampOffset(prev.x, prev.y, clamped, rotation));
  };

  const handleRotate = () => {
    const nextRot = (rotation + 90) % 360;
    setRotation(nextRot);
    setOffset((prev) => clampOffset(prev.x, prev.y, zoom, nextRot));
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const handleApplyCrop = async () => {
    if (!imgRef.current) return;
    setIsApplying(true);
    setLoadError(null);
    try {
      const exportCanvas = document.createElement("canvas");
      drawToCanvas(exportCanvas, EXPORT_SIZE);

      const blob = await new Promise<Blob>((resolve, reject) => {
        exportCanvas.toBlob(
          (result) => (result ? resolve(result) : reject(new Error("Could not export cropped image."))),
          "image/jpeg",
          0.92
        );
      });

      const file = new File([blob], "profile-photo.jpg", { type: "image/jpeg" });
      const uploaded = await uploadPortfolioFile(file, "profile", "portfolio-media");
      onCropped(uploaded.url);
      onOpenChange(false);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to save cropped profile photo."
      );
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crop className="h-5 w-5 text-cyan" />
            Crop Profile Photo
          </DialogTitle>
          <DialogDescription>
            Drag to position your photo, zoom in or out, and rotate until it looks right inside the circle.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4">
          {/* Interactive circular crop stage */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative w-[280px] h-[280px] rounded-2xl overflow-hidden bg-[#080D1A] border border-border cursor-grab active:cursor-grabbing touch-none select-none flex items-center justify-center"
          >
            {imgLoaded ? (
              <canvas
                ref={canvasRef}
                width={PREVIEW_SIZE}
                height={PREVIEW_SIZE}
                className="w-[280px] h-[280px] block pointer-events-none"
              />
            ) : loadError ? (
              <p className="text-xs text-rose-400 text-center px-5 leading-relaxed">
                {loadError}
              </p>
            ) : (
              <Loader2 className="h-8 w-8 text-cyan animate-spin" />
            )}

            {/* Circular guide overlay matching Hero avatar */}
            {imgLoaded && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none rounded-full border-2 border-cyan/80 shadow-[0_0_0_9999px_rgba(8,13,26,0.58)]"
              />
            )}
          </div>

          {imgLoaded && (
            <p className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
              <Move className="h-3.5 w-3.5 text-cyan" />
              Drag photo to reposition
            </p>
          )}

          {loadError && imgLoaded && (
            <p className="text-xs text-rose-400 text-center">{loadError}</p>
          )}

          {/* Zoom slider */}
          <div className="w-full space-y-2">
            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => handleZoomChange(zoom - 0.15)}
                disabled={!imgLoaded || zoom <= 1}
                aria-label="Zoom out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(e) => handleZoomChange(Number(e.target.value))}
                disabled={!imgLoaded}
                aria-label="Zoom level"
                className="w-full accent-cyan cursor-pointer"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => handleZoomChange(zoom + 0.15)}
                disabled={!imgLoaded || zoom >= 3}
                aria-label="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
              <span className="text-xs font-mono text-muted-foreground w-10 text-right shrink-0">
                {zoom.toFixed(1)}x
              </span>
            </div>

            <div className="flex items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRotate}
                disabled={!imgLoaded}
              >
                <RotateCw className="h-3.5 w-3.5 text-cyan" />
                Rotate 90°
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                disabled={!imgLoaded}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isApplying}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="gradient"
            onClick={handleApplyCrop}
            disabled={!imgLoaded || isApplying}
          >
            {isApplying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving Crop...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Apply Crop
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
