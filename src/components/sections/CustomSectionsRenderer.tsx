import { useState } from "react";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  LayoutGrid,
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
import { DynamicIcon } from "@/lib/icons";
import { cn, normalizeUrl } from "@/lib/utils";
import type { CustomSection, CustomSectionItem } from "@/types/portfolio";

interface CustomSectionsRendererProps {
  onCreateSection: () => void;
  onEditSection: (section: CustomSection) => void;
  onAddItem: (section: CustomSection) => void;
  onEditItem: (section: CustomSection, item: CustomSectionItem) => void;
}

export function CustomSectionsRenderer({
  onCreateSection,
  onEditSection,
  onAddItem,
  onEditItem,
}: CustomSectionsRendererProps) {
  const {
    data,
    isOwner,
    isEditMode,
    updateCustomSection,
    deleteCustomSection,
    deleteCustomSectionItem,
  } = usePortfolio();
  const toast = useToast();

  const [deleteSectionTarget, setDeleteSectionTarget] = useState<CustomSection | null>(null);
  const [deleteItemTarget, setDeleteItemTarget] = useState<{
    section: CustomSection;
    item: CustomSectionItem;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const visibleSections = isOwner
    ? data.customSections
    : data.customSections.filter((s) => s.is_published);

  const togglePublish = async (section: CustomSection) => {
    try {
      await updateCustomSection(section.id, { is_published: !section.is_published });
      toast.success(
        section.is_published ? "Section hidden" : "Section published",
        `"${section.title}" updated.`
      );
    } catch (err) {
      toast.error("Update failed", err instanceof Error ? err.message : undefined);
    }
  };

  const confirmDeleteSection = async () => {
    if (!deleteSectionTarget) return;
    setIsDeleting(true);
    try {
      await deleteCustomSection(deleteSectionTarget.id);
      toast.success("Section removed", `"${deleteSectionTarget.title}" was deleted.`);
      setDeleteSectionTarget(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  const confirmDeleteItem = async () => {
    if (!deleteItemTarget) return;
    setIsDeleting(true);
    try {
      await deleteCustomSectionItem(deleteItemTarget.section.id, deleteItemTarget.item.id);
      toast.success("Item removed", `"${deleteItemTarget.item.title}" deleted.`);
      setDeleteItemTarget(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {visibleSections.map((section) => (
        <section
          key={section.id}
          id={`custom-${section.id}`}
          className={cn(
            "py-20 relative",
            !section.is_published && "opacity-80"
          )}
        >
          <div className="section-container">
            <SectionHeader
              badge={section.is_published ? section.badge : `${section.badge} (Hidden Draft)`}
              title={section.title}
              subtitle={section.subtitle ?? undefined}
              actions={
                isEditMode ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="gradient"
                      size="sm"
                      onClick={() => onAddItem(section)}
                    >
                      <Plus className="h-4 w-4" />
                      Add Item
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => togglePublish(section)}
                      title={section.is_published ? "Hide section" : "Publish section"}
                    >
                      {section.is_published ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onEditSection(section)}
                    >
                      <Pencil className="h-3.5 w-3.5 text-cyan" />
                      Edit Section
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteSectionTarget(section)}
                      className="text-rose-400 hover:bg-rose-500/10"
                      aria-label={`Delete ${section.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ) : undefined
              }
            />

            {section.items.length === 0 ? (
              <Reveal>
                <div className="glass-card rounded-3xl p-10 text-center max-w-xl mx-auto border-dashed">
                  <div
                    className="h-12 w-12 rounded-2xl border flex items-center justify-center mx-auto mb-3"
                    style={{
                      backgroundColor: `${section.color}1F`,
                      borderColor: `${section.color}4D`,
                      color: section.color,
                    }}
                  >
                    <DynamicIcon name={section.icon} className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium">
                    No items in &ldquo;{section.title}&rdquo; yet.
                  </p>
                  {isEditMode && (
                    <Button
                      type="button"
                      variant="gradient"
                      size="sm"
                      className="mt-4"
                      onClick={() => onAddItem(section)}
                    >
                      <Plus className="h-4 w-4" />
                      Add First Item
                    </Button>
                  )}
                </div>
              </Reveal>
            ) : section.layout === "pills" ? (
              <Reveal>
                <div className="glass-card rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto flex flex-wrap justify-center gap-3">
                  {section.items.map((item) => (
                    <div
                      key={item.id}
                      className="group inline-flex items-center gap-2.5 rounded-2xl border border-border/80 bg-background/70 dark:bg-[#080D1A]/75 px-4 py-2.5 text-sm font-medium transition-all hover:border-cyan/60 hover:-translate-y-0.5"
                    >
                      <span
                        className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${item.color}1F`,
                          color: item.color,
                        }}
                      >
                        <DynamicIcon name={item.icon} className="h-4 w-4" />
                      </span>
                      <div className="leading-tight">
                        <span>{item.title}</span>
                        {item.badge && (
                          <span className="ml-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan/10 text-cyan-700 dark:text-cyan">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      {item.url && !isEditMode && (
                        <a
                          href={normalizeUrl(item.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-cyan"
                          aria-label={`Open ${item.title}`}
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {isEditMode && (
                        <div className="inline-flex items-center gap-0.5 ml-1 pl-1.5 border-l border-border/60">
                          <button
                            type="button"
                            onClick={() => onEditItem(section, item)}
                            className="p-0.5 text-muted-foreground hover:text-cyan"
                            aria-label={`Edit ${item.title}`}
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteItemTarget({ section, item })}
                            className="p-0.5 text-muted-foreground hover:text-rose-400"
                            aria-label={`Delete ${item.title}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Reveal>
            ) : section.layout === "timeline" ? (
              <div className="max-w-4xl mx-auto relative">
                <div
                  aria-hidden="true"
                  className="absolute left-5 top-4 bottom-4 w-px opacity-50"
                  style={{
                    background: `linear-gradient(to bottom, ${section.color}, #2563EB, #8B5CF6)`,
                  }}
                />
                <div className="space-y-6">
                  {section.items.map((item, idx) => (
                    <Reveal key={item.id} delay={Math.min(idx * 0.05, 0.2)}>
                      <div className="relative pl-14">
                        <div
                          className="absolute left-5 -translate-x-1/2 top-6 h-4 w-4 rounded-full bg-[#080D1A] border-[3px]"
                          style={{
                            borderColor: item.color,
                            boxShadow: `0 0 14px ${item.color}99`,
                          }}
                        />
                        <div className="glass-card-hover rounded-2xl p-6">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                {item.badge && <Badge>{item.badge}</Badge>}
                                {item.subtitle && (
                                  <span className="text-xs font-mono text-muted-foreground">
                                    {item.subtitle}
                                  </span>
                                )}
                              </div>
                              <h3 className="text-lg font-display font-bold">{item.title}</h3>
                            </div>
                            {isEditMode && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onEditItem(section, item)}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-cyan hover:bg-cyan/10"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteItemTarget({ section, item })}
                                  className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                          {item.description && (
                            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                              {item.description}
                            </p>
                          )}
                          {item.image_url && (
                            <img
                              src={item.image_url}
                              alt={item.title}
                              className="mt-3 rounded-xl border border-border/70 h-44 w-full object-cover"
                            />
                          )}
                          {item.url && (
                            <a
                              href={normalizeUrl(item.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-cyan hover:underline"
                            >
                              Open Link <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {section.items.map((item, idx) => (
                  <Reveal key={item.id} delay={Math.min(idx * 0.05, 0.25)}>
                    <div className="glass-card-hover rounded-2xl overflow-hidden h-full flex flex-col">
                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="h-44 w-full object-cover border-b border-border/60"
                        />
                      )}
                      <div className="p-6 flex flex-col flex-1">
                        <div className="flex items-start justify-between gap-2 mb-4">
                          <div
                            className="h-11 w-11 rounded-xl border flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: `${item.color}1F`,
                              borderColor: `${item.color}4D`,
                              color: item.color,
                            }}
                          >
                            <DynamicIcon name={item.icon} className="h-5 w-5" />
                          </div>
                          {isEditMode ? (
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => onEditItem(section, item)}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-cyan hover:bg-cyan/10"
                                aria-label={`Edit ${item.title}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteItemTarget({ section, item })}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                                aria-label={`Delete ${item.title}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            item.badge && <Badge>{item.badge}</Badge>
                          )}
                        </div>

                        <h3 className="text-lg font-display font-bold leading-snug">
                          {item.title}
                        </h3>
                        {item.subtitle && (
                          <p className="text-xs font-mono text-cyan-700 dark:text-cyan mt-1">
                            {item.subtitle}
                          </p>
                        )}
                        {item.description && (
                          <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed flex-1">
                            {item.description}
                          </p>
                        )}

                        {item.url && (
                          <a
                            href={normalizeUrl(item.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 pt-3 border-t border-border/60 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-700 dark:text-cyan hover:underline"
                          >
                            Open Link
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}

      {/* Prominent "Create Any New Section" strip visible only in Edit Mode */}
      {isEditMode && (
        <section className="py-10">
          <div className="section-container">
            <button
              type="button"
              onClick={onCreateSection}
              className="w-full max-w-3xl mx-auto rounded-3xl border-2 border-dashed border-cyan/40 bg-cyan/5 hover:bg-cyan/10 hover:border-cyan/70 p-8 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left transition-all group"
            >
              <div className="h-12 w-12 rounded-2xl bg-cyan/15 border border-cyan/35 flex items-center justify-center text-cyan group-hover:scale-105 transition-transform shrink-0">
                <LayoutGrid className="h-6 w-6" />
              </div>
              <div>
                <p className="font-display font-bold text-base text-foreground">
                  + Create Any New Section (Auto-Designed)
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Add Coding Profiles, Languages Known, Workshops, Achievements, Goals, Internships — literally anything!
                </p>
              </div>
            </button>
          </div>
        </section>
      )}

      <ConfirmDialog
        open={Boolean(deleteSectionTarget)}
        onOpenChange={(open) => !open && setDeleteSectionTarget(null)}
        title={`Delete section "${deleteSectionTarget?.title}"?`}
        description="This custom section and all items inside it will be permanently removed."
        onConfirm={confirmDeleteSection}
        isLoading={isDeleting}
      />

      <ConfirmDialog
        open={Boolean(deleteItemTarget)}
        onOpenChange={(open) => !open && setDeleteItemTarget(null)}
        title={`Delete "${deleteItemTarget?.item.title}"?`}
        description="This item will be removed from the section."
        onConfirm={confirmDeleteItem}
        isLoading={isDeleting}
      />
    </>
  );
}
