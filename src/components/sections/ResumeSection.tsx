import { useState } from "react";
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  Trash2,
  Upload,
} from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Reveal } from "@/components/common/Reveal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate, formatFileSize } from "@/lib/utils";

interface ResumeSectionProps {
  onManageResume: () => void;
}

export function ResumeSection({ onManageResume }: ResumeSectionProps) {
  const { activeResume, isEditMode, deleteResume } = usePortfolio();
  const toast = useToast();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!activeResume) return;
    setIsDeleting(true);
    try {
      await deleteResume(activeResume.id);
      toast.success("Resume removed", "You can upload a new PDF anytime.");
      setDeleteOpen(false);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section id="resume" className="py-24 relative">
      <div className="section-container">
        <SectionHeader
          badge="Resume / CV"
          title="Curriculum"
          highlight="Vitae"
          subtitle="Always view or download my latest uploaded resume PDF directly from this page."
          actions={
            isEditMode ? (
              <Button type="button" variant="gradient" size="sm" onClick={onManageResume}>
                <Upload className="h-4 w-4" />
                {activeResume ? "Replace Resume PDF" : "Upload Resume PDF"}
              </Button>
            ) : undefined
          }
        />

        <Reveal className="max-w-3xl mx-auto">
          <div className="glass-card glow-border rounded-3xl p-7 sm:p-10 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-cyan/15 blur-3xl pointer-events-none"
            />

            {activeResume ? (
              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-start gap-4 min-w-0">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-electric/25 to-cyan/25 border border-cyan/35 flex items-center justify-center text-cyan shrink-0">
                    <FileText className="h-7 w-7" />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-500 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Latest Version Available
                    </span>
                    <h3 className="text-xl font-display font-bold mt-1 truncate">
                      {activeResume.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 break-all">
                      {activeResume.file_name} &middot; {formatFileSize(activeResume.file_size)}
                      {activeResume.uploaded_at && (
                        <> &middot; Updated {formatDate(activeResume.uploaded_at)}</>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewOpen(true)}
                  >
                    <Eye className="h-4 w-4 text-cyan" />
                    View Online
                  </Button>
                  <Button type="button" variant="gradient" size="sm" asChild>
                    <a
                      href={activeResume.file_url}
                      download={activeResume.file_name || "Shaik-Vajeer-Babu-Resume.pdf"}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="h-4 w-4" />
                      Download PDF
                    </a>
                  </Button>
                  {isEditMode && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteOpen(true)}
                      className="text-rose-400 hover:bg-rose-500/10"
                      aria-label="Delete resume"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="relative z-10 text-center py-6">
                <div className="h-14 w-14 rounded-2xl bg-blue-500/10 border border-cyan/25 flex items-center justify-center text-cyan mx-auto mb-4">
                  <FileText className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-display font-bold">Resume Coming Soon</h3>
                <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto leading-relaxed">
                  No PDF resume has been uploaded yet. Once uploaded, visitors can preview and download the latest version right here.
                </p>
                {isEditMode && (
                  <Button
                    type="button"
                    variant="gradient"
                    className="mt-6"
                    onClick={onManageResume}
                  >
                    <Upload className="h-4 w-4" />
                    Upload PDF Resume
                  </Button>
                )}
              </div>
            )}
          </div>
        </Reveal>
      </div>

      {/* Online PDF Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{activeResume?.title ?? "Resume Preview"}</DialogTitle>
            <DialogDescription>{activeResume?.file_name}</DialogDescription>
          </DialogHeader>
          {activeResume && (
            <>
              <div className="flex-1 min-h-[380px] rounded-xl overflow-hidden border border-border bg-muted/40">
                <iframe
                  src={activeResume.file_url}
                  title={activeResume.title}
                  className="w-full h-full min-h-[380px]"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-4">
                <Button type="button" variant="outline" size="sm" asChild>
                  <a
                    href={activeResume.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open in New Tab
                  </a>
                </Button>
                <Button type="button" variant="gradient" size="sm" asChild>
                  <a
                    href={activeResume.file_url}
                    download={activeResume.file_name || "Shaik-Vajeer-Babu-Resume.pdf"}
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </a>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete current resume?"
        description="This will remove the currently displayed PDF from your portfolio."
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </section>
  );
}
