import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Compass,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Reveal } from "@/components/common/Reveal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { LearningMilestone } from "@/types/portfolio";

interface JourneySectionProps {
  onAddMilestone: () => void;
  onEditMilestone: (milestone: LearningMilestone) => void;
}

export function JourneySection({
  onAddMilestone,
  onEditMilestone,
}: JourneySectionProps) {
  const { data, isEditMode, deleteMilestone, reorderMilestones } = usePortfolio();
  const toast = useToast();

  const [deleteTarget, setDeleteTarget] = useState<LearningMilestone | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const milestones = [...data.learningJourney].sort((a, b) => a.sort_order - b.sort_order);

  const moveMilestone = async (id: string, direction: -1 | 1) => {
    const idx = milestones.findIndex((m) => m.id === id);
    const nextIdx = idx + direction;
    if (idx < 0 || nextIdx < 0 || nextIdx >= milestones.length) return;
    const copy = [...milestones];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    try {
      await reorderMilestones(copy.map((m) => m.id));
    } catch (err) {
      toast.error("Reorder failed", err instanceof Error ? err.message : undefined);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteMilestone(deleteTarget.id);
      toast.success("Milestone removed", `"${deleteTarget.topic}" was deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section id="journey" className="py-24 relative">
      <div className="section-container">
        <SectionHeader
          badge="Learning Journey"
          title="My Continuous"
          highlight="Growth Timeline"
          subtitle="Documenting real milestones as I explore Python, SQL, Big Data, Analytics, AI, and Machine Learning — updated only as I achieve them."
          actions={
            isEditMode ? (
              <Button type="button" variant="gradient" size="sm" onClick={onAddMilestone}>
                <Plus className="h-4 w-4" />
                + Add Learning Milestone
              </Button>
            ) : undefined
          }
        />

        {milestones.length === 0 ? (
          <Reveal>
            <div className="glass-card rounded-3xl p-10 sm:p-14 text-center max-w-2xl mx-auto">
              <div className="h-14 w-14 rounded-2xl bg-cyan/10 border border-cyan/30 flex items-center justify-center text-cyan mx-auto mb-5">
                <Compass className="h-7 w-7" />
              </div>
              <h3 className="text-xl sm:text-2xl font-display font-bold">
                Timeline Ready for Real Milestones
              </h3>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                Nothing is marked as learned here automatically. Every topic, course, or milestone appears only when personally added to track genuine progress.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono uppercase tracking-wider text-[10px] mr-1">
                  Future topics may include:
                </span>
                {["Python", "Power BI", "SQL", "Hadoop", "Machine Learning"].map((topic) => (
                  <span
                    key={topic}
                    className="px-2.5 py-1 rounded-full border border-border/70 bg-background/50"
                  >
                    {topic}
                  </span>
                ))}
              </div>
              {isEditMode && (
                <Button
                  type="button"
                  variant="gradient"
                  className="mt-7"
                  onClick={onAddMilestone}
                >
                  <Plus className="h-4 w-4" />
                  + Add First Milestone
                </Button>
              )}
            </div>
          </Reveal>
        ) : (
          <div className="relative max-w-4xl mx-auto">
            {/* Vertical glowing timeline spine */}
            <div
              aria-hidden="true"
              className="absolute left-5 md:left-1/2 md:-translate-x-1/2 top-2 bottom-2 w-px bg-gradient-to-b from-cyan via-electric to-violet-accent opacity-50"
            />

            <div className="space-y-8">
              {milestones.map((item, idx) => {
                const isEven = idx % 2 === 0;
                return (
                  <Reveal key={item.id} delay={Math.min(idx * 0.06, 0.25)}>
                    <div
                      className={`relative flex flex-col md:flex-row items-start ${
                        isEven ? "md:flex-row" : "md:flex-row-reverse"
                      }`}
                    >
                      {/* Timeline Node */}
                      <div className="absolute left-5 md:left-1/2 -translate-x-1/2 top-6 h-4 w-4 rounded-full bg-[#080D1A] border-[3px] border-cyan shadow-[0_0_16px_rgba(56,189,248,0.75)] z-10" />

                      <div
                        className={`pl-14 md:pl-0 w-full md:w-[calc(50%-2rem)] ${
                          isEven ? "md:pr-2" : "md:pl-2"
                        }`}
                      >
                        <div className="glass-card-hover rounded-2xl p-6">
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge>{item.category}</Badge>
                              <span className="inline-flex items-center gap-1 text-xs font-mono text-muted-foreground">
                                <Calendar className="h-3 w-3 text-cyan" />
                                {item.milestone_date}
                              </span>
                            </div>
                            {isEditMode && (
                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => moveMilestone(item.id, -1)}
                                  className="p-1 text-muted-foreground hover:text-cyan disabled:opacity-25"
                                  aria-label="Move milestone up"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === milestones.length - 1}
                                  onClick={() => moveMilestone(item.id, 1)}
                                  className="p-1 text-muted-foreground hover:text-cyan disabled:opacity-25"
                                  aria-label="Move milestone down"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onEditMilestone(item)}
                                  className="p-1 text-muted-foreground hover:text-cyan"
                                  aria-label={`Edit ${item.topic}`}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(item)}
                                  className="p-1 text-muted-foreground hover:text-rose-400"
                                  aria-label={`Delete ${item.topic}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>

                          <h3 className="text-lg font-display font-bold leading-snug">
                            {item.topic}
                          </h3>
                          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                            {item.description}
                          </p>

                          {item.image_url && (
                            <div className="mt-4 rounded-xl overflow-hidden border border-border/70">
                              <img
                                src={item.image_url}
                                alt={item.topic}
                                className="w-full h-40 object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete milestone "${deleteTarget?.topic}"?`}
        description="This milestone will be permanently removed from your learning journey."
        onConfirm={confirmDelete}
        isLoading={isDeleting}
      />
    </section>
  );
}
