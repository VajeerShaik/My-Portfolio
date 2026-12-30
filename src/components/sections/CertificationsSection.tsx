import { useState } from "react";
import {
  Award,
  Calendar,
  ExternalLink,
  Eye,
  FileText,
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
import { normalizeUrl } from "@/lib/utils";
import type { Certification } from "@/types/portfolio";

interface CertificationsSectionProps {
  onAddCertificate: () => void;
  onEditCertificate: (cert: Certification) => void;
  onViewCertificate: (cert: Certification) => void;
}

export function CertificationsSection({
  onAddCertificate,
  onEditCertificate,
  onViewCertificate,
}: CertificationsSectionProps) {
  const { data, isEditMode, deleteCertificate } = usePortfolio();
  const toast = useToast();

  const [deleteTarget, setDeleteTarget] = useState<Certification | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteCertificate(deleteTarget.id);
      toast.success("Certificate removed", `"${deleteTarget.name}" was deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section id="certifications" className="py-24 relative">
      <div className="section-container">
        <SectionHeader
          badge="Certifications & Achievements"
          title="Verified Credentials &"
          highlight="Achievements"
          subtitle="A gallery dedicated to authentic certificates, courses, and milestones earned along my journey."
          actions={
            isEditMode ? (
              <Button type="button" variant="gradient" size="sm" onClick={onAddCertificate}>
                <Plus className="h-4 w-4" />
                + Add Certificate
              </Button>
            ) : undefined
          }
        />

        {data.certifications.length === 0 ? (
          <Reveal>
            <div className="glass-card rounded-3xl p-10 sm:p-14 text-center max-w-2xl mx-auto">
              <div className="h-14 w-14 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mx-auto mb-5">
                <Award className="h-7 w-7" />
              </div>
              <h3 className="text-xl sm:text-2xl font-display font-bold">
                Credentials Coming Soon
              </h3>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                No certificates have been uploaded yet. Genuine certifications and achievements will appear here with verification links and downloadable copies as I earn them.
              </p>
              {isEditMode && (
                <Button
                  type="button"
                  variant="gradient"
                  className="mt-7"
                  onClick={onAddCertificate}
                >
                  <Plus className="h-4 w-4" />
                  + Add Your First Certificate
                </Button>
              )}
            </div>
          </Reveal>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.certifications.map((cert, idx) => (
              <Reveal key={cert.id} delay={Math.min(idx * 0.06, 0.25)}>
                <div className="glass-card-hover rounded-2xl overflow-hidden h-full flex flex-col">
                  {/* Preview Banner */}
                  <div
                    onClick={() => cert.file_url && onViewCertificate(cert)}
                    className={`relative h-44 bg-gradient-to-br from-[#0F1B36] via-[#122245] to-[#231942] border-b border-border/60 overflow-hidden ${
                      cert.file_url ? "cursor-pointer group" : ""
                    }`}
                  >
                    {cert.file_url && cert.file_type === "image" ? (
                      <img
                        src={cert.file_url}
                        alt={cert.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full flex flex-col items-center justify-center text-sky-300/70 gap-2">
                        {cert.file_type === "pdf" ? (
                          <>
                            <FileText className="h-11 w-11 text-cyan" />
                            <span className="text-xs font-mono">PDF Certificate</span>
                          </>
                        ) : (
                          <>
                            <Award className="h-11 w-11 text-purple-300" />
                            <span className="text-xs font-mono">Credential</span>
                          </>
                        )}
                      </div>
                    )}

                    {cert.file_url && (
                      <div className="absolute inset-0 bg-[#080D1A]/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-xs font-semibold text-white">
                          <Eye className="h-3.5 w-3.5" />
                          View Certificate
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <Badge variant="purple">{cert.issuer}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-muted-foreground">
                        <Calendar className="h-3 w-3 text-cyan" />
                        {cert.issue_date}
                      </span>
                    </div>

                    <h3 className="text-lg font-display font-bold leading-snug">
                      {cert.name}
                    </h3>

                    {cert.description && (
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed flex-1">
                        {cert.description}
                      </p>
                    )}

                    <div className="mt-5 pt-4 border-t border-border/60 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {cert.file_url && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onViewCertificate(cert)}
                          >
                            <Eye className="h-3.5 w-3.5 text-cyan" />
                            View
                          </Button>
                        )}
                        {cert.verification_url && (
                          <a
                            href={normalizeUrl(cert.verification_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-700 dark:text-cyan hover:opacity-80 px-2.5 py-1.5 rounded-lg bg-cyan/10 border border-cyan/30"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Verify
                          </a>
                        )}
                      </div>

                      {isEditMode && (
                        <div className="flex items-center gap-1 ml-auto">
                          <button
                            type="button"
                            onClick={() => onEditCertificate(cert)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-cyan hover:bg-cyan/10"
                            aria-label={`Edit ${cert.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(cert)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                            aria-label={`Delete ${cert.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete certificate "${deleteTarget?.name}"?`}
        description="This certificate will be permanently removed from your portfolio."
        onConfirm={confirmDelete}
        isLoading={isDeleting}
      />
    </section>
  );
}
