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
import { CATEGORY_COLORS, SKILL_ICON_NAMES } from "@/lib/icons";
import type { SkillCategory } from "@/types/portfolio";

interface CategoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCategory: SkillCategory | null;
}

export function CategoryModal({
  open,
  onOpenChange,
  editingCategory,
}: CategoryModalProps) {
  const { addSkillCategory, updateSkillCategory } = usePortfolio();
  const toast = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("Layers");
  const [color, setColor] = useState("#38BDF8");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingCategory) {
      setName(editingCategory.name);
      setDescription(editingCategory.description ?? "");
      setIcon(editingCategory.icon || "Layers");
      setColor(editingCategory.color || "#38BDF8");
    } else {
      setName("");
      setDescription("");
      setIcon("Layers");
      setColor("#38BDF8");
    }
  }, [open, editingCategory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setIsSaving(true);
    try {
      if (editingCategory) {
        await updateSkillCategory(editingCategory.id, {
          name: trimmed,
          description: description.trim() || null,
          icon,
          color,
        });
        toast.success("Category updated", `${trimmed} saved.`);
      } else {
        await addSkillCategory({
          name: trimmed,
          description: description.trim() || null,
          icon,
          color,
        });
        toast.success("Category created", `${trimmed} added to your skills section.`);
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
            {editingCategory ? "Edit Skill Category" : "Create New Category"}
          </DialogTitle>
          <DialogDescription>
            Organize your growing skills into clean custom categories.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cat-name">Category Name</Label>
            <Input
              id="cat-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Cloud & DevOps, Visualization"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cat-desc">Short Description (Optional)</Label>
            <Input
              id="cat-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of this skill domain"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Accent Color</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={`Select color ${hex}`}
                  className={`h-8 w-8 rounded-lg border-2 transition-transform ${
                    color === hex ? "scale-110 border-white shadow-lg" : "border-transparent"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Category Icon</Label>
            <IconPicker icons={SKILL_ICON_NAMES} selected={icon} onSelect={setIcon} />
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
                  Save Category
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
