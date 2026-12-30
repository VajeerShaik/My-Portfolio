import { Download, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { normalizeUrl } from "@/lib/utils";
import type { Certification } from "@/types/portfolio";

interface CertificateViewerModalProps {
  certificate: Certification | null;
  onClose: () => void;
}

export function CertificateViewerModal({
  certificate,
  onClose,
}: CertificateViewerModalProps) {
  return (
    <Dialog open={Boolean(certificate)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>{certificate?.name}</DialogTitle>
          <DialogDescription>
            {certificate?.issuer} &middot; {certificate?.issue_date}
          </DialogDescription>
        </DialogHeader>

        {certificate?.file_url && (
          <div className="space-y-4">
            {certificate.file_type === "pdf" ? (
              <div className="h-[65vh] rounded-xl overflow-hidden border border-border bg-muted/40">
                <iframe
                  src={certificate.file_url}
                  title={certificate.name}
                  className="w-full h-full"
                />
              </div>
            ) : (
              <div className="rounded-xl overflow-hidden border border-border bg-[#080D1A]/60 flex items-center justify-center max-h-[68vh]">
                <img
                  src={certificate.file_url}
                  alt={certificate.name}
                  className="max-w-full max-h-[68vh] object-contain"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {certificate.verification_url && (
                <Button type="button" variant="outline" size="sm" asChild>
                  <a
                    href={normalizeUrl(certificate.verification_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4 text-cyan" />
                    Verify Credential
                  </a>
                </Button>
              )}
              <Button type="button" variant="gradient" size="sm" asChild>
                <a
                  href={certificate.file_url}
                  download={certificate.name}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="h-4 w-4" />
                  Download
                </a>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
