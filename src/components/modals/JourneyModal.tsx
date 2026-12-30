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
import type { LearningMilestone } from "@/types/portfolio";

interface JourneyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingMilestone: LearningMilestone | null;
}

export function JourneyModal({
  open,
  onOpenChange,
  editingMilestone,
}: JourneyModalProps) {
  const { addMilestone, updateMilestone } = usePortfolio();
  const toast = useToast();

  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [milestoneDate, setMilestoneDate] = useState("");
  const [category, setCategory] = useState("Data Analytics");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingMilestone) {
      setTopic(editingMilestone.topic);
      setDescription(editingMilestone.description);
      setMilestoneDate(editingMilestone.milestone_date);
      setCategory(editingMilestone.category);
      setImageUrl(editingMilestone.image_url);
    } else {
      setTopic("");
      setDescription("");
      setMilestoneDate(new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" }));
      setCategory("Programming");
      setImageUrl(null);
    }
  }, [open, editingMilestone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !description.trim()) return;

    setIsSaving(true);
    try {
      const payload = {
        topic: topic.trim(),
        description: description.trim(),
        milestone_date: milestoneDate.trim() || "Ongoing",
        category: category.trim() || "General",
        image_url: imageUrl,
      };
      if (editingMilestone) {
        await updateMilestone(editingMilestone.id, payload);
        toast.success("Milestone updated", `"${payload.topic}" saved.`);
      } else {
        await addMilestone(payload);
        toast.success("Milestone added!", `"${payload.topic}" added to your timeline.`);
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
            {editingMilestone ? "Edit Learning Milestone" : "Add Learning Milestone"}
          </DialogTitle>
          <DialogDescription>
            Record real technologies, courses, or concepts you have learned.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="jm-topic">Technology or Topic</Label>
            <Input
              id="jm-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Python Fundamentals, Power BI, SQL Joins..."
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="jm-date">Date</Label>
              <Input
                id="jm-date"
                value={milestoneDate}
                onChange={(e) => setMilestoneDate(e.target.value)}
                placeholder="e.g., Dec 2026"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="jm-cat">Category</Label>
              <Input
                id="jm-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Programming / Big Data / AI"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="jm-desc">Description</Label>
            <Textarea
              id="jm-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What did you learn or practice in this milestone?"
              rows={3}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Optional Image or Certificate Preview</Label>
            <FileUpload
              label="Upload Image (Optional)"
              accept="image/*"
              folder="journey"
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
                  Save Milestone
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
