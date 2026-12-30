import React, { useEffect, useState } from "react";
import { Loader2, Save, Sparkles } from "lucide-react";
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
import { autoDesignFromText } from "@/lib/autoDesign";
import { DynamicIcon } from "@/lib/icons";
import type { CustomSection, CustomSectionItem } from "@/types/portfolio";

interface CustomItemModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  section: CustomSection | null;
  editingItem: CustomSectionItem | null;
}

export function CustomItemModal({
  open,
  onOpenChange,
  section,
  editingItem,
}: CustomItemModalProps) {
  const { addCustomSectionItem, updateCustomSectionItem } = usePortfolio();
  const toast = useToast();

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      setTitle(editingItem.title);
      setSubtitle(editingItem.subtitle ?? "");
      setBadge(editingItem.badge ?? "");
      setDescription(editingItem.description ?? "");
      setUrl(editingItem.url ?? "");
      setImageUrl(editingItem.image_url ?? null);
    } else {
      setTitle("");
      setSubtitle("");
      setBadge("");
      setDescription("");
      setUrl("");
      setImageUrl(null);
    }
  }, [open, editingItem]);

  const previewStyle = autoDesignFromText(`${title} ${subtitle} ${section?.title ?? ""}`);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!section || !title.trim()) return;

    setIsSaving(true);
    try {
      const style = autoDesignFromText(`${title} ${subtitle} ${section.title}`);
      const payload = {
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        badge: badge.trim() || null,
        description: description.trim() || null,
        url: url.trim() || null,
        image_url: imageUrl,
        icon: style.icon,
        color: style.color,
      };
      if (editingItem) {
        await updateCustomSectionItem(section.id, editingItem.id, payload);
        toast.success("Item updated", `"${payload.title}" saved.`);
      } else {
        await addCustomSectionItem(section.id, payload);
        toast.success("Added!", `"${payload.title}" auto-styled inside ${section.title}.`);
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
            {editingItem ? "Edit Item" : `Add to "${section?.title ?? "Section"}"`}
          </DialogTitle>
          <DialogDescription>
            Only the title is required — everything else is optional and automatically styled!
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ci-title">Title (Required)</Label>
            <Input
              id="ci-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., LeetCode Profile, Telugu, Hackathon Winner..."
              required
            />
          </div>

          <div className="rounded-xl border border-border/70 bg-background/50 px-3.5 py-2 flex items-center gap-2.5">
            <div
              className="h-8 w-8 rounded-lg border flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${previewStyle.color}1F`,
                borderColor: `${previewStyle.color}4D`,
                color: previewStyle.color,
              }}
            >
              <DynamicIcon name={previewStyle.icon} className="h-4 w-4" />
            </div>
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-cyan" />
              Auto-picked icon &amp; color for <strong className="text-foreground">{title.trim() || "this item"}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ci-sub">Subtitle (Optional)</Label>
              <Input
                id="ci-sub"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g., @username or Organizer"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ci-badge">Date / Tag (Optional)</Label>
              <Input
                id="ci-badge"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g., 2026, Fluent, 1st Place"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ci-desc">Short Description (Optional)</Label>
            <Textarea
              id="ci-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Add any extra details..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ci-url">Link URL (Optional)</Label>
            <Input
              id="ci-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="space-y-1.5">
            <Label>Image (Optional)</Label>
            <FileUpload
              label="Upload Image (Optional)"
              accept="image/*"
              folder="custom"
              currentUrl={imageUrl}
              previewType="image"
              onUploaded={(res) => setImageUrl(res.url)}
              onClear={() => setImageUrl(null)}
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
                  {editingItem ? "Update Item" : "Add Item"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
