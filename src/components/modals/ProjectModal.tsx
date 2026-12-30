import React, { useEffect, useState } from "react";
import { Loader2, Plus, Save, X } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { FileUpload } from "@/components/common/FileUpload";
import type { Project, ProjectStatus } from "@/types/portfolio";

interface ProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProject: Project | null;
}

const PROJECT_STATUSES: ProjectStatus[] = ["Planning", "In Progress", "Completed"];

export function ProjectModal({
  open,
  onOpenChange,
  editingProject,
}: ProjectModalProps) {
  const { addProject, updateProject } = usePortfolio();
  const toast = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [techInput, setTechInput] = useState("");
  const [technologies, setTechnologies] = useState<string[]>([]);
  const [githubUrl, setGithubUrl] = useState("");
  const [liveDemoUrl, setLiveDemoUrl] = useState("");
  const [category, setCategory] = useState("Data Science");
  const [status, setStatus] = useState<ProjectStatus>("Planning");
  const [isPublished, setIsPublished] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setTitle(editingProject.title);
      setDescription(editingProject.description);
      setImageUrl(editingProject.image_url);
      setTechnologies(editingProject.technologies ?? []);
      setGithubUrl(editingProject.github_url ?? "");
      setLiveDemoUrl(editingProject.live_demo_url ?? "");
      setCategory(editingProject.category || "Data Science");
      setStatus(editingProject.status);
      setIsPublished(editingProject.is_published);
      setTechInput("");
    } else {
      setTitle("");
      setDescription("");
      setImageUrl(null);
      setTechnologies([]);
      setGithubUrl("");
      setLiveDemoUrl("");
      setCategory("Data Science");
      setStatus("Planning");
      setIsPublished(true);
      setTechInput("");
    }
  }, [open, editingProject]);

  const addTechTag = () => {
    const cleaned = techInput.trim();
    if (!cleaned) return;
    const parts = cleaned
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p && !technologies.includes(p));
    if (parts.length > 0) setTechnologies((prev) => [...prev, ...parts]);
    setTechInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error("Title and description are required.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        image_url: imageUrl,
        technologies,
        github_url: githubUrl.trim() || null,
        live_demo_url: liveDemoUrl.trim() || null,
        category: category.trim() || "Data Science",
        status,
        is_published: isPublished,
      };
      if (editingProject) {
        await updateProject(editingProject.id, payload);
        toast.success("Project updated", `"${payload.title}" saved.`);
      } else {
        await addProject(payload);
        toast.success("Project added!", `"${payload.title}" is now saved.`);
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editingProject ? "Edit Project" : "Add New Project"}</DialogTitle>
          <DialogDescription>
            Showcase your genuine work. You can keep drafts hidden until ready to publish.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="proj-title">Project Title</Label>
            <Input
              id="proj-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Retail Sales Exploratory Analysis"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="proj-desc">Project Description</Label>
            <Textarea
              id="proj-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem, approach, tools, and what you learned..."
              rows={3}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Project Image / Screenshot</Label>
            <FileUpload
              label="Upload Project Screenshot"
              accept="image/*"
              folder="projects"
              currentUrl={imageUrl}
              previewType="image"
              onUploaded={(res) => setImageUrl(res.url)}
              onClear={() => setImageUrl(null)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="proj-cat">Project Category</Label>
              <Input
                id="proj-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Data Science / Analytics / AI / ML"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-status">Project Status</Label>
              <select
                id="proj-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="flex h-10 w-full rounded-xl border border-input bg-background/80 dark:bg-[#080D1A] px-3.5 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan/60"
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Technologies multi-tag input */}
          <div className="space-y-1.5">
            <Label htmlFor="proj-tech">Technologies Used</Label>
            <div className="flex gap-2">
              <Input
                id="proj-tech"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="Type a tag (e.g., Python, Pandas) and press Enter"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTechTag();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addTechTag}>
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            {technologies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1.5">
                {technologies.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan/10 border border-cyan/30 text-xs font-mono text-cyan-700 dark:text-cyan"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() =>
                        setTechnologies((prev) => prev.filter((item) => item !== tech))
                      }
                      aria-label={`Remove ${tech}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="proj-github">GitHub Repository URL (Optional)</Label>
              <Input
                id="proj-github"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-demo">Live Demo URL (Optional)</Label>
              <Input
                id="proj-demo"
                value={liveDemoUrl}
                onChange={(e) => setLiveDemoUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-background/50 p-3.5">
            <div>
              <p className="text-sm font-medium">Publish on Public Portfolio</p>
              <p className="text-xs text-muted-foreground">
                When turned off, this project stays hidden as a private draft.
              </p>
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
                  {editingProject ? "Update Project" : "Save Project"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
