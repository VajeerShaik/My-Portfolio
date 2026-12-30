import { useState } from "react";
import { Calendar, GraduationCap, Pencil, Plus, School, Trash2 } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Reveal } from "@/components/common/Reveal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Education } from "@/types/portfolio";

interface EducationSectionProps {
  onAddEducation: () => void;
  onEditEducation: (item: Education) => void;
}

export function EducationSection({
  onAddEducation,
  onEditEducation,
}: EducationSectionProps) {
  const { data, isEditMode, deleteEducation } = usePortfolio();
  const toast = useToast();

  const [deleteTarget, setDeleteTarget] = useState<Education | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const items = [...data.education].sort((a, b) => a.sort_order - b.sort_order);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteEducation(deleteTarget.id);
      toast.success("Education removed", "Academic entry was deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section id="education" className="py-24 relative">
      <div className="section-container">
        <SectionHeader
          badge="Education"
          title="Academic"
          highlight="Foundation"
          subtitle="Formal education building strong fundamentals in Big Data Analytics, programming, and modern computing."
          actions={
            isEditMode ? (
              <Button type="button" variant="gradient" size="sm" onClick={onAddEducation}>
                <Plus className="h-4 w-4" />
                Add Education
              </Button>
            ) : undefined
          }
        />

        {items.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center max-w-xl mx-auto">
            <GraduationCap className="h-10 w-10 text-cyan/60 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              No education entries added yet.
            </p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto relative">
            <div
              aria-hidden="true"
              className="absolute left-6 top-4 bottom-4 w-px bg-gradient-to-b from-cyan via-electric to-violet-accent opacity-45"
            />

            <div className="space-y-6">
              {items.map((edu, idx) => (
                <Reveal key={edu.id} delay={idx * 0.08}>
                  <div className="relative pl-16">
                    <div className="absolute left-6 -translate-x-1/2 top-7 h-10 w-10 rounded-xl bg-gradient-to-br from-electric via-cyan to-violet-accent p-[1.5px] shadow-lg shadow-cyan/20">
                      <div className="h-full w-full rounded-[10px] bg-white dark:bg-[#080D1A] flex items-center justify-center text-cyan">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                    </div>

                    <div className="glass-card-hover glow-border rounded-3xl p-6 sm:p-8">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge>{edu.status || `Expected ${edu.end_year}`}</Badge>
                            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                              <Calendar className="h-3.5 w-3.5 text-cyan" />
                              {edu.start_year ? `${edu.start_year} — ${edu.end_year}` : edu.end_year}
                            </span>
                          </div>
                          <h3 className="text-xl sm:text-2xl font-display font-bold pt-1">
                            {edu.degree}
                          </h3>
                          {edu.specialization && (
                            <p className="text-sm sm:text-base font-medium gradient-text">
                              Specialization: {edu.specialization}
                            </p>
                          )}
                        </div>

                        {isEditMode && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditEducation(edu)}
                              className="p-2 rounded-lg text-muted-foreground hover:text-cyan hover:bg-cyan/10 transition-colors"
                              aria-label={`Edit ${edu.degree}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(edu)}
                              className="p-2 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              aria-label={`Delete ${edu.degree}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-foreground/90">
                        <span className="inline-flex items-center gap-2 font-medium">
                          <School className="h-4 w-4 text-cyan" />
                          {edu.institution}
                        </span>
                        {edu.grade && (
                          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-300 text-xs font-mono">
                            {edu.grade}
                          </span>
                        )}
                      </div>

                      {edu.description && (
                        <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete education entry?"
        description={`Remove "${deleteTarget?.degree}" from your portfolio?`}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
      />
    </section>
  );
}
