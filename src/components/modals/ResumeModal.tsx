import React, { useEffect, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileUpload } from "@/components/common/FileUpload";

interface ResumeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ResumeModal({ open, onOpenChange }: ResumeModalProps) {
  const { activeResume, saveResume } = usePortfolio();
  const toast = useToast();

  const [title, setTitle] = useState("Shaik Vajeer Babu - Resume");
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(activeResume?.title || "Shaik Vajeer Babu - Resume");
    setFileUrl(null);
    setFileName("");
    setFileSize(null);
  }, [open, activeResume]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileUrl) {
      toast.error("Please upload a PDF resume file first.");
      return;
    }

    setIsSaving(true);
    try {
      await saveResume({
        title: title.trim() || "Shaik Vajeer Babu - Resume",
        file_name: fileName || "resume.pdf",
        file_url: fileUrl,
        file_size: fileSize,
      });
      toast.success("Resume published!", "The latest PDF is now active on your portfolio.");
      onOpenChange(false);
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{activeResume ? "Replace Resume PDF" : "Upload Resume PDF"}</DialogTitle>
          <DialogDescription>
            The newly uploaded PDF automatically becomes the active download in both the Hero and Resume sections.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="resume-title">Display Title</Label>
            <Input
              id="resume-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Shaik Vajeer Babu - Resume"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>PDF File</Label>
            <FileUpload
              label="Upload Resume PDF"
              accept="application/pdf"
              folder="resumes"
              bucket="portfolio-resumes"
              currentUrl={fileUrl}
              previewType="pdf"
              helperText="PDF format only (up to 15 MB on Supabase Storage)"
              onUploaded={(res) => {
                setFileUrl(res.url);
                setFileName(res.fileName);
                setFileSize(res.fileSize);
              }}
              onClear={() => {
                setFileUrl(null);
                setFileName("");
                setFileSize(null);
              }}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="gradient" disabled={isSaving || !fileUrl}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Publish Resume
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
