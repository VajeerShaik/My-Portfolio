import React, { useRef, useState } from "react";
import { FileText, Loader2, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadPortfolioFile, type UploadBucket, type UploadResult } from "@/lib/storage";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  label?: string;
  accept: string;
  folder: string;
  bucket?: UploadBucket;
  currentUrl?: string | null;
  previewType?: "image" | "pdf" | "auto";
  helperText?: string;
  onUploaded: (result: UploadResult) => void;
  onClear?: () => void;
  className?: string;
}

export function FileUpload({
  label = "Upload File",
  accept,
  folder,
  bucket = "portfolio-media",
  currentUrl,
  previewType = "image",
  helperText,
  onUploaded,
  onClear,
  className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setIsUploading(true);
    try {
      const result = await uploadPortfolioFile(file, folder, bucket);
      onUploaded(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const isPdf =
    previewType === "pdf" ||
    (previewType === "auto" &&
      Boolean(currentUrl && (currentUrl.includes("application/pdf") || currentUrl.toLowerCase().endsWith(".pdf"))));

  return (
    <div className={cn("space-y-2.5", className)}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-all",
          isDragging
            ? "border-cyan bg-cyan/10"
            : "border-border hover:border-cyan/60 hover:bg-cyan/5 bg-background/40"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2 py-2">
            <Loader2 className="h-7 w-7 text-cyan animate-spin" />
            <p className="text-xs text-muted-foreground">Uploading securely...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <div className="h-10 w-10 rounded-xl bg-cyan/10 border border-cyan/25 flex items-center justify-center text-cyan">
              <UploadCloud className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium">{label}</p>
            <p className="text-xs text-muted-foreground">
              {helperText ?? "Click to browse or drag and drop"}
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-rose-400 font-medium">{error}</p>
      )}

      {currentUrl && (
        <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-background/50 p-2.5">
          {isPdf ? (
            <div className="h-11 w-11 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-cyan shrink-0">
              <FileText className="h-5 w-5" />
            </div>
          ) : (
            <img
              src={currentUrl}
              alt="Uploaded preview"
              className="h-11 w-11 rounded-lg object-cover border border-border shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">
              {isPdf ? "PDF Document attached" : "Image attached"}
            </p>
            <p className="text-[11px] text-muted-foreground truncate">
              {currentUrl.startsWith("data:") ? "Stored in local preview" : currentUrl}
            </p>
          </div>
          {onClear && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              aria-label="Remove file"
            >
              <Trash2 className="h-4 w-4 text-rose-400" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
