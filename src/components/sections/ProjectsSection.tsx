import { useMemo, useState } from "react";
import {
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  Github,
  Pencil,
  Plus,
  Rocket,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Reveal } from "@/components/common/Reveal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, normalizeUrl } from "@/lib/utils";
import type { Project, ProjectStatus } from "@/types/portfolio";

interface ProjectsSectionProps {
  onAddProject: () => void;
  onEditProject: (project: Project) => void;
}

const STATUS_BADGE_MAP: Record<ProjectStatus, "warning" | "default" | "success"> = {
  Planning: "warning",
  "In Progress": "default",
  Completed: "success",
};

export function ProjectsSection({ onAddProject, onEditProject }: ProjectsSectionProps) {
  const { data, isOwner, isEditMode, updateProject, deleteProject } = usePortfolio();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const visibleProjects = useMemo(() => {
    return isOwner ? data.projects : data.projects.filter((p) => p.is_published);
  }, [data.projects, isOwner]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(visibleProjects.map((p) => p.category).filter(Boolean)));
    return ["All", ...unique];
  }, [visibleProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleProjects.filter((project) => {
      const catMatch = selectedCategory === "All" || project.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [visibleProjects, selectedCategory, searchQuery]);

  const togglePublish = async (project: Project) => {
    try {
      await updateProject(project.id, { is_published: !project.is_published });
      toast.success(
        project.is_published ? "Project hidden" : "Project published",
        project.is_published
          ? "Only you can see this project until published."
          : "This project is now visible on your public portfolio."
      );
    } catch (err) {
      toast.error("Update failed", err instanceof Error ? err.message : undefined);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteProject(deleteTarget.id);
      toast.success("Project deleted", `"${deleteTarget.title}" was removed.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section id="projects" className="py-24 relative">
      <div className="section-container">
        <SectionHeader
          badge="Projects Showcase"
          title="Building Meaningful"
          highlight="Data Projects"
          subtitle="Real-world data analytics, Python, machine learning, and AI projects added personally as I build them."
          actions={
            isEditMode ? (
              <Button type="button" variant="gradient" size="sm" onClick={onAddProject}>
                <Plus className="h-4 w-4" />
                + Add Project
              </Button>
            ) : undefined
          }
        />

        {visibleProjects.length === 0 ? (
          <Reveal>
            <div className="glass-card glow-border rounded-3xl p-10 sm:p-16 text-center max-w-3xl mx-auto relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(56,189,248,0.14),transparent_60%)] pointer-events-none"
              />
              <div className="relative z-10 flex flex-col items-center">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-electric/25 via-cyan/20 to-violet-accent/25 border border-cyan/35 flex items-center justify-center mb-6 shadow-lg shadow-cyan/10">
                  <Rocket className="h-8 w-8 text-cyan" />
                </div>
                <Badge variant="purple" className="mb-4 uppercase tracking-wider text-[10px]">
                  Coming Soon
                </Badge>
                <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
                  Great Ideas Start With Learning.
                </h3>
                <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                  I&apos;m currently learning, exploring new technologies and preparing to build meaningful real-world projects. My projects will be showcased here as I progress.
                </p>

                {isEditMode && (
                  <Button
                    type="button"
                    variant="gradient"
                    className="mt-7"
                    onClick={onAddProject}
                  >
                    <Plus className="h-4 w-4" />
                    + Add Your First Project
                  </Button>
                )}
              </div>
            </div>
          </Reveal>
        ) : (
          <>
            {/* Search & Filter */}
            <Reveal className="mb-9 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              <div className="relative max-w-md w-full">
                <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects by title, category, or technology..."
                  className="pl-10 pr-9"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      "px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all",
                      selectedCategory === cat
                        ? "bg-gradient-to-r from-electric to-cyan text-white border-transparent"
                        : "border-border bg-background/50 text-muted-foreground hover:text-foreground hover:border-cyan/50"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </Reveal>

            {filteredProjects.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center">
                <p className="text-sm text-muted-foreground">
                  No projects match your current filter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project, idx) => (
                  <Reveal key={project.id} delay={Math.min(idx * 0.06, 0.25)}>
                    <article
                      className={cn(
                        "glass-card-hover rounded-2xl overflow-hidden h-full flex flex-col",
                        !project.is_published && "opacity-75 border-dashed border-amber-500/40"
                      )}
                    >
                      {/* Thumbnail */}
                      <div className="relative h-48 w-full bg-gradient-to-br from-[#0F1B36] via-[#132549] to-[#1D1B4B] overflow-hidden border-b border-border/60">
                        {project.image_url ? (
                          <img
                            src={project.image_url}
                            alt={project.title}
                            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                          />
                        ) : (
                          <div className="h-full w-full flex flex-col items-center justify-center text-sky-300/60">
                            <FolderGit2 className="h-11 w-11 mb-2" />
                            <span className="text-xs font-mono uppercase tracking-wider">
                              {project.category}
                            </span>
                          </div>
                        )}

                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          <Badge variant={STATUS_BADGE_MAP[project.status]}>
                            {project.status}
                          </Badge>
                          {!project.is_published && (
                            <Badge variant="outline" className="bg-background/80 backdrop-blur-sm">
                              Hidden Draft
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Body */}
                      <div className="p-6 flex flex-col flex-1">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan">
                          {project.category}
                        </span>
                        <h3 className="text-xl font-display font-bold mt-1.5 leading-snug">
                          {project.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed flex-1">
                          {project.description}
                        </p>

                        {project.technologies.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {project.technologies.map((tech) => (
                              <span
                                key={tech}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-blue-500/10 text-blue-700 dark:text-sky-200 border border-blue-500/20"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Links */}
                        <div className="mt-5 pt-4 border-t border-border/60 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {project.github_url && (
                              <a
                                href={normalizeUrl(project.github_url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-cyan transition-colors px-2.5 py-1.5 rounded-lg border border-border/70 hover:border-cyan/40"
                              >
                                <Github className="h-3.5 w-3.5" />
                                Code
                              </a>
                            )}
                            {project.live_demo_url && (
                              <a
                                href={normalizeUrl(project.live_demo_url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-700 dark:text-cyan hover:opacity-85 transition-opacity px-2.5 py-1.5 rounded-lg bg-cyan/10 border border-cyan/30"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Live Demo
                              </a>
                            )}
                          </div>

                          {isEditMode && (
                            <div className="flex items-center gap-1 ml-auto">
                              <button
                                type="button"
                                onClick={() => togglePublish(project)}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-cyan hover:bg-cyan/10"
                                title={project.is_published ? "Hide project" : "Publish project"}
                                aria-label="Toggle visibility"
                              >
                                {project.is_published ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => onEditProject(project)}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-cyan hover:bg-cyan/10"
                                aria-label={`Edit ${project.title}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(project)}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                                aria-label={`Delete ${project.title}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.title}"?`}
        description="This project will be permanently removed from your portfolio."
        onConfirm={confirmDelete}
        isLoading={isDeleting}
      />
    </section>
  );
}
