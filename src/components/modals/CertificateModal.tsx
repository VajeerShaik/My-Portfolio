import React, { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { FileUpload } from "@/components/common/FileUpload";
import type { Certification } from "@/types/portfolio";

interface CertificateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCert: Certification | null;
}

export function CertificateModal({
  open,
  onOpenChange,
  editingCert,
}: CertificateModalProps) {
  const { addCertificate, updateCertificate } = usePortfolio();
  const toast = useToast();

  const [name, setName] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<"image" | "pdf" | "none">("none");
  const [verificationUrl, setVerificationUrl] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingCert) {
      setName(editingCert.name);
      setIssuer(editingCert.issuer);
      setIssueDate(editingCert.issue_date);
      setFileUrl(editingCert.file_url);
      setFileType(editingCert.file_type);
      setVerificationUrl(editingCert.verification_url ?? "");
      setDescription(editingCert.description ?? "");
    } else {
      setName("");
      setIssuer("");
      setIssueDate(new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" }));
      setFileUrl(null);
      setFileType("none");
      setVerificationUrl("");
      setDescription("");
    }
  }, [open, editingCert]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !issuer.trim()) return;

    setIsSaving(true);
    try {
      const payload = {
        name: name.trim(),
        issuer: issuer.trim(),
        issue_date: issueDate.trim() || "Issued",
        file_url: fileUrl,
        file_type: fileUrl ? fileType : "none",
        verification_url: verificationUrl.trim() || null,
        description: description.trim() || null,
      };
      if (editingCert) {
        await updateCertificate(editingCert.id, payload);
        toast.success("Certificate updated", `"${payload.name}" saved.`);
      } else {
        await addCertificate(payload);
        toast.success("Certificate added!", `"${payload.name}" is now in your gallery.`);
      }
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
          <DialogTitle>
            {editingCert ? "Edit Certificate" : "Add New Certificate"}
          </DialogTitle>
          <DialogDescription>
            Upload an image or PDF certificate along with its issuer and verification URL.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cert-name">Certificate Name</Label>
            <Input
              id="cert-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Python for Data Science"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="cert-issuer">Issuing Organization</Label>
              <Input
                id="cert-issuer"
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                placeholder="e.g., Coursera, IBM, NPTEL"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cert-date">Issue Date</Label>
              <Input
                id="cert-date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                placeholder="e.g., Jan 2027"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Certificate Image or PDF</Label>
            <FileUpload
              label="Upload Certificate (Image or PDF)"
              accept="image/*,application/pdf"
              folder="certificates"
              currentUrl={fileUrl}
              previewType="auto"
              onUploaded={(res) => {
                setFileUrl(res.url);
                const lower = res.fileName.toLowerCase();
                setFileType(
                  lower.endsWith(".pdf") || res.url.includes("application/pdf") ? "pdf" : "image"
                );
              }}
              onClear={() => {
                setFileUrl(null);
                setFileType("none");
              }}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cert-url">Verification URL (Optional)</Label>
            <Input
              id="cert-url"
              value={verificationUrl}
              onChange={(e) => setVerificationUrl(e.target.value)}
              placeholder="https://coursera.org/verify/..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cert-desc">Description (Optional)</Label>
            <Textarea
              id="cert-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Brief note on skills or coursework covered..."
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
            <Button type="submit" variant="gradient" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Certificate
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
