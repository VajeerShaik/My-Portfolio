import { Lock, ShieldCheck } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { DynamicIcon } from "@/lib/icons";
import { getInitials, normalizeUrl } from "@/lib/utils";

const QUICK_LINKS = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#journey", label: "Journey" },
  { href: "#education", label: "Education" },
  { href: "#certifications", label: "Certificates" },
  { href: "#resume", label: "Resume" },
  { href: "#contact", label: "Contact" },
];

export function Footer() {
  const { data, isOwner, setIsLoginOpen } = usePortfolio();
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-border/70 bg-white/50 dark:bg-[#060A14]/80 backdrop-blur-xl mt-20">
      <div className="section-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-border/60">
          {/* Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-electric via-cyan to-violet-accent p-[1.5px]">
                <div className="h-full w-full rounded-[10px] bg-white dark:bg-[#080D1A] flex items-center justify-center font-display font-bold text-xs gradient-text">
                  {getInitials(data.profile.full_name)}
                </div>
              </div>
              <div>
                <h3 className="font-display font-bold text-base">{data.profile.full_name}</h3>
                <p className="text-xs text-muted-foreground">
                  {data.profile.degree} — {data.profile.specialization}
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              {data.profile.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {data.socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={normalizeUrl(link.url)}
                  target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  aria-label={link.platform}
                  title={link.is_placeholder ? `${link.platform} (Update URL in Edit Mode)` : link.platform}
                  className="h-9 w-9 rounded-lg border border-border/70 bg-background/60 flex items-center justify-center text-muted-foreground hover:text-cyan hover:border-cyan/50 transition-all"
                >
                  <DynamicIcon name={link.icon} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Quick Navigation
            </h4>
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
              {QUICK_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm text-muted-foreground hover:text-cyan transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          {/* Education & Owner */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Academic Profile
            </h4>
            <p className="text-sm font-medium">{data.profile.university}</p>
            <p className="text-xs text-muted-foreground">
              Expected Graduation: {data.profile.expected_graduation}
            </p>
            <p className="text-xs text-muted-foreground">{data.profile.availability_status}</p>
            <button
              type="button"
              onClick={() => setIsLoginOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-cyan transition-colors"
            >
              {isOwner ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Manage Portfolio Active
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Owner Portal
                </>
              )}
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>
            &copy; {year} {data.profile.full_name}. All rights reserved.
          </p>
          <p className="font-mono text-[11px]">
            Built with React, TypeScript, Tailwind &amp; Supabase
          </p>
        </div>
      </div>
    </footer>
  );
}
