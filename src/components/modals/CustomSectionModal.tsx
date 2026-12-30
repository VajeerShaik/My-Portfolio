import React, { useEffect, useState } from "react";
import { LayoutGrid, ListOrdered, Loader2, Save, Sparkles, Tag } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { autoDesignFromText } from "@/lib/autoDesign";
import { DynamicIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { CustomSection, CustomSectionLayout } from "@/types/portfolio";

interface CustomSectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingSection: CustomSection | null;
}

const LAYOUT_OPTIONS: Array<{
  value: CustomSectionLayout;
  label: string;
  desc: string;
  icon: typeof LayoutGrid;
}> = [
  { value: "cards", label: "Cards Grid", desc: "Best for workshops, achievements, profiles", icon: LayoutGrid },
  { value: "pills", label: "Clean Pills", desc: "Best for languages, tools, interests", icon: Tag },
  { value: "timeline", label: "Timeline", desc: "Best for events, experience, goals", icon: ListOrdered },
];

const QUICK_IDEAS = [
  "Coding Profiles",
  "Languages Known",
  "Workshops & Events",
  "Achievements",
  "Internships",
  "Future Goals",
];

export function CustomSectionModal({
  open,
  onOpenChange,
  editingSection,
}: CustomSectionModalProps) {
  const { addCustomSection, updateCustomSection } = usePortfolio();
  const toast = useToast();

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("");
  const [layout, setLayout] = useState<CustomSectionLayout>("cards");
  const [isPublished, setIsPublished] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingSection) {
      setTitle(editingSection.title);
      setSubtitle(editingSection.subtitle ?? "");
      setBadge(editingSection.badge);
      setLayout(editingSection.layout);
      setIsPublished(editingSection.is_published);
    } else {
      setTitle("");
      setSubtitle("");
      setBadge("");
      setLayout("cards");
      setIsPublished(true);
    }
  }, [open, editingSection]);

  const previewStyle = autoDesignFromText(title || "Featured");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    setIsSaving(true);
    try {
      const style = autoDesignFromText(trimmed);
      const payload = {
        title: trimmed,
        subtitle: subtitle.trim() || null,
        badge: badge.trim() || trimmed,
        layout,
        icon: style.icon,
        color: style.color,
        is_published: isPublished,
      };

      if (editingSection) {
        await updateCustomSection(editingSection.id, payload);
        toast.success("Section updated", `"${trimmed}" refreshed automatically.`);
      } else {
        await addCustomSection(payload);
        toast.success("Section created!", `"${trimmed}" is now live — click + Add Item inside it.`);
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
            {editingSection ? "Edit Custom Section" : "Create Any New Section"}
          </DialogTitle>
          <DialogDescription>
            Just enter a title — icon, colors, and responsive glassmorphism layout are designed automatically.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!editingSection && (
            <div className="space-y-1.5">
              <Label>Quick Ideas (Optional)</Label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_IDEAS.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => {
                      setTitle(idea);
                      if (idea === "Languages Known") setLayout("pills");
                      else if (idea === "Workshops & Events" || idea === "Internships") setLayout("timeline");
                      else setLayout("cards");
                    }}
                    className="px-2.5 py-1 rounded-full text-[11px] border border-border/80 bg-background/60 hover:border-cyan/60 hover:text-cyan transition-colors"
                  >
                    + {idea}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="cs-title">Section Title</Label>
            <Input
              id="cs-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Coding Profiles, Workshops, Languages Known..."
              required
            />
          </div>

          {/* Live Auto-Design Preview */}
          <div className="rounded-xl border border-border/70 bg-background/50 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="h-9 w-9 rounded-lg border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: `${previewStyle.color}1F`,
                  borderColor: `${previewStyle.color}4D`,
                  color: previewStyle.color,
                }}
              >
                <DynamicIcon name={previewStyle.icon} className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-mono text-muted-foreground flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-cyan" />
                  Auto-designed style
                </p>
                <p className="text-sm font-semibold truncate">
                  {title.trim() || "Your Section Title"}
                </p>
              </div>
            </div>
            <span
              className="h-3.5 w-3.5 rounded-full shrink-0"
              style={{ backgroundColor: previewStyle.color }}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cs-subtitle">Short Subtitle (Optional)</Label>
            <Input
              id="cs-subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="One line describing this section..."
            />
          </div>

          <div className="space-y-1.5">
            <Label>Automatic Layout Style</Label>
            <div className="grid grid-cols-3 gap-2">
              {LAYOUT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = layout === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setLayout(opt.value)}
                    className={cn(
                      "rounded-xl border p-3 text-left transition-all",
                      active
                        ? "border-cyan bg-cyan/10 text-cyan"
                        : "border-border bg-background/50 text-muted-foreground hover:border-cyan/40 hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 mb-1.5" />
                    <p className="text-xs font-semibold">{opt.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-background/50 p-3">
            <div>
              <p className="text-xs font-semibold">Show on Public Portfolio</p>
              <p className="text-[11px] text-muted-foreground">Hide anytime while editing</p>
            </div>
            <Switch checked={isPublished} onCheckedChange={setIsPublished} />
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
                  {editingSection ? "Save Section" : "Create Section"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
