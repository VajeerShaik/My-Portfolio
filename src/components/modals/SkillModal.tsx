import React, { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, FolderPlus, Loader2, Save, Sparkles } from "lucide-react";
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
import { FileUpload } from "@/components/common/FileUpload";
import { autoDesignFromText, suggestCategoryId } from "@/lib/autoDesign";
import { CATEGORY_COLORS, DynamicIcon, SKILL_ICON_NAMES } from "@/lib/icons";
import type { Skill } from "@/types/portfolio";

interface SkillModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingSkill: Skill | null;
  defaultCategoryId?: string;
}

const CREATE_NEW_VALUE = "__create_new_category__";

export function SkillModal({
  open,
  onOpenChange,
  editingSkill,
  defaultCategoryId,
}: SkillModalProps) {
  const { data, addSkill, addSkillsBulk, updateSkill, addSkillCategory } = usePortfolio();
  const toast = useToast();

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [manualIcon, setManualIcon] = useState<string | null>(null);
  const [customIconUrl, setCustomIconUrl] = useState<string | null>(null);
  const [showCustomize, setShowCustomize] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingSkill) {
      setName(editingSkill.name);
      setCategoryId(editingSkill.category_id);
      setCategoryTouched(true);
      setManualIcon(editingSkill.icon || "Sparkles");
      setCustomIconUrl(editingSkill.custom_icon_url);
      setNewCategoryName("");
      setShowCustomize(false);
    } else {
      setName("");
      setCategoryId(defaultCategoryId || data.skillCategories[0]?.id || CREATE_NEW_VALUE);
      setCategoryTouched(Boolean(defaultCategoryId));
      setManualIcon(null);
      setCustomIconUrl(null);
      setNewCategoryName("");
      setShowCustomize(false);
    }
  }, [open, editingSkill, defaultCategoryId, data.skillCategories]);

  // Auto-suggest best category as user types (unless they manually chose one!)
  useEffect(() => {
    if (!open || editingSkill || categoryTouched || !name.trim()) return;
    const firstItem = name.split(",")[0].trim();
    const suggested = suggestCategoryId(firstItem, data.skillCategories);
    if (suggested) setCategoryId(suggested);
  }, [name, open, editingSkill, categoryTouched, data.skillCategories]);

  const parsedNames = editingSkill
    ? [name.trim()].filter(Boolean)
    : name
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean);

  const firstPreviewName = parsedNames[0] || "";
  const autoStyle = autoDesignFromText(firstPreviewName);
  const activeIcon = manualIcon ?? autoStyle.icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedNames.length === 0) {
      toast.error("Please enter at least one skill or technology name.");
      return;
    }

    setIsSaving(true);
    try {
      let targetCategoryId = categoryId;

      if (categoryId === CREATE_NEW_VALUE) {
        const trimmedCat = newCategoryName.trim();
        if (!trimmedCat) {
          toast.error("Enter a name for the new category");
          setIsSaving(false);
          return;
        }
        const catStyle = autoDesignFromText(trimmedCat);
        const createdCat = await addSkillCategory({
          name: trimmedCat,
          description: null,
          icon: catStyle.icon,
          color: catStyle.color || CATEGORY_COLORS[data.skillCategories.length % CATEGORY_COLORS.length],
        });
        targetCategoryId = createdCat.id;
      }

      if (editingSkill) {
        const trimmedName = parsedNames[0];
        await updateSkill(editingSkill.id, {
          name: trimmedName,
          category_id: targetCategoryId,
          icon: activeIcon,
          custom_icon_url: customIconUrl,
        });
        toast.success("Skill updated", `${trimmedName} saved successfully.`);
      } else if (parsedNames.length > 1) {
        await addSkillsBulk(
          parsedNames.map((item) => {
            const st = autoDesignFromText(item);
            return {
              name: item,
              category_id: targetCategoryId,
              icon: manualIcon ?? st.icon,
              custom_icon_url: customIconUrl,
            };
          })
        );
        toast.success(
          `${parsedNames.length} skills added!`,
          "Each skill was automatically styled with a matching icon."
        );
      } else {
        const single = parsedNames[0];
        await addSkill({
          name: single,
          category_id: targetCategoryId,
          icon: activeIcon,
          custom_icon_url: customIconUrl,
        });
        toast.success("Skill added!", `${single} was auto-designed and added.`);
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
            {editingSkill ? "Edit Skill" : "Quick Add Skill / Programming"}
          </DialogTitle>
          <DialogDescription>
            {editingSkill
              ? "Rename, move category, or customize this skill's icon."
              : "Type ANY skill or multiple separated by commas (e.g., Power BI, C++, Docker) — icons & layout auto-apply!"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Simple Skill Name input */}
          <div className="space-y-1.5">
            <Label htmlFor="skill-name">
              {editingSkill ? "Skill Name" : "Skill(s) or Language(s)"}
            </Label>
            <Input
              id="skill-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                editingSkill
                  ? "e.g., Python"
                  : "e.g., Power BI, C++, React, Docker, Excel..."
              }
              required
              autoFocus
            />
          </div>

          {/* Live Auto-Design Preview Chips */}
          {parsedNames.length > 0 && (
            <div className="rounded-xl border border-cyan/25 bg-cyan/5 p-3 space-y-2">
              <p className="text-[11px] font-mono text-cyan-700 dark:text-cyan flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                Live Auto-Designed Preview
              </p>
              <div className="flex flex-wrap gap-2">
                {parsedNames.map((item, idx) => {
                  const st = autoDesignFromText(item);
                  const previewIcon = manualIcon ?? st.icon;
                  return (
                    <span
                      key={`${item}-${idx}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/80 dark:bg-[#080D1A]/85 px-3 py-1.5 text-sm font-medium"
                    >
                      {customIconUrl ? (
                        <img src={customIconUrl} alt={item} className="h-4 w-4 rounded object-contain" />
                      ) : (
                        <DynamicIcon
                          name={previewIcon}
                          className="h-4 w-4"
                          style={{ color: st.color }}
                        />
                      )}
                      {item}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Category (auto-suggested!) */}
          <div className="space-y-1.5">
            <Label htmlFor="skill-category">Category (Auto-Suggested or Choose Any)</Label>
            <select
              id="skill-category"
              value={categoryId}
              onChange={(e) => {
                setCategoryTouched(true);
                setCategoryId(e.target.value);
              }}
              className="flex h-10 w-full rounded-xl border border-input bg-background/80 dark:bg-[#080D1A] px-3.5 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan/60"
            >
              {data.skillCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
              <option value={CREATE_NEW_VALUE}>+ Create New Category...</option>
            </select>
          </div>

          {categoryId === CREATE_NEW_VALUE && (
            <div className="space-y-1.5 rounded-xl border border-cyan/30 bg-cyan/5 p-3.5 animate-fade-in">
              <Label htmlFor="new-cat-name" className="flex items-center gap-1.5 text-cyan">
                <FolderPlus className="h-3.5 w-3.5" />
                New Category Name
              </Label>
              <Input
                id="new-cat-name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="e.g., Web Development, Cloud, Design..."
                required
              />
            </div>
          )}

          {/* Optional collapsible Icon Customization */}
          <div className="rounded-xl border border-border/70 bg-background/40">
            <button
              type="button"
              onClick={() => setShowCustomize((prev) => !prev)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>Customize Icon or Upload Logo (Optional — Auto-picked!)</span>
              {showCustomize ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {showCustomize && (
              <div className="px-3.5 pb-3.5 space-y-3 border-t border-border/50 pt-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label>Pick Built-in Icon</Label>
                    {manualIcon && (
                      <button
                        type="button"
                        onClick={() => setManualIcon(null)}
                        className="text-[11px] text-cyan hover:underline"
                      >
                        Reset to auto
                      </button>
                    )}
                  </div>
                  <IconPicker
                    icons={SKILL_ICON_NAMES}
                    selected={activeIcon}
                    onSelect={(selected) => {
                      setManualIcon(selected);
                      setCustomIconUrl(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Or Upload Custom Icon</Label>
                  <FileUpload
                    label="Upload SVG / PNG Icon"
                    accept="image/*"
                    folder="skill-icons"
                    currentUrl={customIconUrl}
                    previewType="image"
                    onUploaded={(res) => setCustomIconUrl(res.url)}
                    onClear={() => setCustomIconUrl(null)}
                  />
                </div>
              </div>
            )}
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
                  {editingSkill
                    ? "Update Skill"
                    : parsedNames.length > 1
                      ? `Add ${parsedNames.length} Skills`
                      : "Add Skill"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
