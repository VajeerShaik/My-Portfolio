import { useState } from "react";
import { ArrowUpRight, Pencil, Plus, Trash2 } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Reveal } from "@/components/common/Reveal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/lib/icons";
import { normalizeUrl } from "@/lib/utils";
import type { SocialLink } from "@/types/portfolio";

interface SocialSectionProps {
  onAddSocial: () => void;
  onEditSocial: (link: SocialLink) => void;
}

export function SocialSection({ onAddSocial, onEditSocial }: SocialSectionProps) {
  const { data, isEditMode, deleteSocialLink } = usePortfolio();
  const toast = useToast();

  const [deleteTarget, setDeleteTarget] = useState<SocialLink | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteSocialLink(deleteTarget.id);
      toast.success("Link removed", `${deleteTarget.platform} link deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section id="links" className="py-20 relative">
      <div className="section-container">
        <SectionHeader
          badge="Social & Profiles"
          title="Connect Across"
          highlight="Platforms"
          subtitle="Find me online across professional, coding, and social channels."
          actions={
            isEditMode ? (
              <Button type="button" variant="gradient" size="sm" onClick={onAddSocial}>
                <Plus className="h-4 w-4" />
                Add New Link
              </Button>
            ) : undefined
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto">
          {data.socialLinks.map((link, idx) => (
            <Reveal key={link.id} delay={idx * 0.05}>
              <div className="glass-card-hover rounded-2xl p-5 h-full flex flex-col justify-between group">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-electric/20 to-cyan/20 border border-cyan/30 flex items-center justify-center text-cyan group-hover:scale-105 transition-transform">
                      <DynamicIcon name={link.icon} className="h-5 w-5" />
                    </div>
                    {isEditMode ? (
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onEditSocial(link)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-cyan hover:bg-cyan/10"
                          aria-label={`Edit ${link.platform}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(link)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                          aria-label={`Delete ${link.platform}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-cyan group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-bold text-base">{link.platform}</h3>
                    {link.is_placeholder && isEditMode && (
                      <Badge variant="warning" className="text-[9px] px-2 py-0.5">
                        Placeholder
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{link.label}</p>
                </div>

                <a
                  href={normalizeUrl(link.url)}
                  target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  className="mt-4 pt-3 border-t border-border/60 text-xs font-mono text-cyan-700 dark:text-cyan hover:underline truncate block"
                >
                  {link.url.replace(/^mailto:/, "").replace(/^https?:\/\//, "")}
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.platform} link?`}
        description="This link will be removed from your social section, hero, and footer."
        onConfirm={confirmDelete}
        isLoading={isDeleting}
      />
    </section>
  );
}
