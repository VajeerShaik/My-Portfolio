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
import { IconPicker } from "@/components/common/IconPicker";
import { SOCIAL_ICON_NAMES } from "@/lib/icons";
import type { SocialLink } from "@/types/portfolio";

interface SocialLinkModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingLink: SocialLink | null;
}

export function SocialLinkModal({
  open,
  onOpenChange,
  editingLink,
}: SocialLinkModalProps) {
  const { addSocialLink, updateSocialLink } = usePortfolio();
  const toast = useToast();

  const [platform, setPlatform] = useState("");
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [icon, setIcon] = useState("Link2");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingLink) {
      setPlatform(editingLink.platform);
      setLabel(editingLink.label);
      setUrl(editingLink.url);
      setIcon(editingLink.icon || "Link2");
    } else {
      setPlatform("");
      setLabel("");
      setUrl("");
      setIcon("Link2");
    }
  }, [open, editingLink]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!platform.trim() || !url.trim()) return;

    const finalUrl =
      platform.toLowerCase() === "email" && !url.trim().startsWith("mailto:")
        ? `mailto:${url.trim()}`
        : url.trim();

    setIsSaving(true);
    try {
      const payload = {
        platform: platform.trim(),
        label: label.trim() || `Visit ${platform.trim()}`,
        url: finalUrl,
        icon,
        is_placeholder: false,
      };
      if (editingLink) {
        await updateSocialLink(editingLink.id, payload);
        toast.success("Link updated", `${payload.platform} link saved.`);
      } else {
        await addSocialLink(payload);
        toast.success("Link added!", `${payload.platform} is now visible.`);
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
            {editingLink ? `Edit ${editingLink.platform} Link` : "Add New Social Link"}
          </DialogTitle>
          <DialogDescription>
            Keep your LinkedIn, GitHub, email, and other profile links up to date.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="soc-platform">Platform Name</Label>
              <Input
                id="soc-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                placeholder="e.g., LinkedIn, GitHub, Kaggle"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="soc-label">Short Label</Label>
              <Input
                id="soc-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., Connect on LinkedIn"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="soc-url">URL or Email Address</Label>
            <Input
              id="soc-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://linkedin.com/in/your-username"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Select Icon</Label>
            <IconPicker icons={SOCIAL_ICON_NAMES} selected={icon} onSelect={setIcon} />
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
                  Save Link
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
