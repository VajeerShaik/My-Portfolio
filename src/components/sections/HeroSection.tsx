import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Download,
  GraduationCap,
  Mail,
  Pencil,
  Route,
  Sparkles,
} from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/lib/icons";
import { getInitials, normalizeUrl } from "@/lib/utils";

interface HeroSectionProps {
  onEditProfile: () => void;
}

export function HeroSection({ onEditProfile }: HeroSectionProps) {
  const { data, isEditMode, activeResume } = usePortfolio();
  const toast = useToast();
  const { profile, socialLinks } = data;

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDownloadResume = () => {
    if (!activeResume) {
      scrollTo("resume");
      toast.info(
        "Resume not uploaded yet",
        "Check back soon — the owner can upload a PDF resume directly in the Resume section."
      );
      return;
    }
    const link = document.createElement("a");
    link.href = activeResume.file_url;
    link.download = activeResume.file_name || "Shaik-Vajeer-Babu-Resume.pdf";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const heroSocials = socialLinks.filter((l) =>
    ["linkedin", "github", "email"].includes(l.platform.toLowerCase())
  );
  const displaySocials = heroSocials.length > 0 ? heroSocials : socialLinks.slice(0, 3);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden"
    >
      {/* Subtle architectural grid & ambient radial glows */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-hero-grid bg-[size:56px_56px] opacity-55 dark:opacity-35 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_76%)] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-blue-600/20 dark:bg-blue-600/25 blur-[120px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute top-24 -right-24 h-96 w-96 rounded-full bg-cyan/15 dark:bg-cyan/20 blur-[130px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-purple-600/15 blur-[120px] pointer-events-none"
      />

      <div className="section-container relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-7 text-center lg:text-left order-2 lg:order-1">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 mb-6"
            >
              <Badge className="px-3.5 py-1.5 text-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {profile.availability_status}
              </Badge>
              {isEditMode && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onEditProfile}
                  className="border-cyan/50 text-cyan"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Hero &amp; Photo
                </Button>
              )}
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-base sm:text-lg font-medium text-cyan-700 dark:text-cyan mb-3"
            >
              {profile.greeting}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14 }}
              className="text-4xl sm:text-5xl md:text-6xl xl:text-[4.2rem] font-display font-bold tracking-tight leading-[1.05]"
            >
              <span className="gradient-text">{profile.headline}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22 }}
              className="mt-5 text-lg sm:text-xl font-medium text-foreground/95 leading-snug max-w-2xl mx-auto lg:mx-0"
            >
              &ldquo;{profile.tagline}&rdquo;
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="mt-3 text-sm font-mono text-blue-700 dark:text-sky-300/90 tracking-wide"
            >
              {profile.subtitle}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34 }}
              className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              {profile.short_intro}
            </motion.p>

            {/* Primary CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42 }}
              className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              <Button
                type="button"
                variant="gradient"
                size="lg"
                onClick={() => scrollTo("skills")}
              >
                <Sparkles className="h-4 w-4" />
                Explore My Skills
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => scrollTo("journey")}
              >
                <Route className="h-4 w-4 text-cyan" />
                View My Journey
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => scrollTo("contact")}
              >
                <Mail className="h-4 w-4 text-cyan" />
                Contact Me
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={handleDownloadResume}
              >
                <Download className="h-4 w-4" />
                Download Resume
              </Button>
            </motion.div>

            {/* Social Row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.52 }}
              className="mt-8 flex items-center justify-center lg:justify-start gap-3"
            >
              <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground mr-1">
                Connect
              </span>
              {displaySocials.map((link) => (
                <a
                  key={link.id}
                  href={normalizeUrl(link.url)}
                  target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  aria-label={link.platform}
                  title={link.platform}
                  className="h-10 w-10 rounded-xl glass-card flex items-center justify-center text-muted-foreground hover:text-cyan hover:border-cyan/50 hover:-translate-y-0.5 transition-all"
                >
                  <DynamicIcon name={link.icon} className="h-4 w-4" />
                </a>
              ))}
            </motion.div>
          </div>

          {/* Right Avatar / Photo Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center order-1 lg:order-2"
          >
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 xl:w-[22.5rem] xl:h-[22.5rem]">
              {/* Rotating dashed data ring */}
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-full border border-dashed border-cyan/35 animate-spin-slow"
              >
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-cyan shadow-[0_0_16px_#38BDF8]" />
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-violet-accent shadow-[0_0_14px_#8B5CF6]" />
              </div>

              {/* Glow backdrop */}
              <div
                aria-hidden="true"
                className="absolute inset-3 rounded-full bg-gradient-to-tr from-electric via-cyan to-violet-accent opacity-30 blur-2xl animate-pulse-glow"
              />

              {/* Avatar Frame */}
              <div className="relative h-full w-full rounded-full p-2 bg-gradient-to-br from-cyan via-electric to-violet-accent shadow-2xl shadow-blue-600/25">
                <div className="relative h-full w-full rounded-full overflow-hidden bg-slate-900 dark:bg-[#080D1A] flex items-center justify-center">
                  {profile.profile_photo_url ? (
                    <img
                      src={profile.profile_photo_url}
                      alt={profile.full_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="relative h-full w-full flex flex-col items-center justify-center bg-[radial-gradient(circle_at_30%_25%,rgba(56,189,248,0.22),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(139,92,246,0.25),transparent_55%)]">
                      <div className="text-6xl sm:text-7xl font-display font-bold tracking-tighter gradient-text select-none">
                        {getInitials(profile.full_name)}
                      </div>
                      <span className="mt-2 px-3 py-1 rounded-full bg-white/5 border border-cyan/25 text-[11px] font-mono uppercase tracking-widest text-sky-300">
                        Data Science Student
                      </span>
                    </div>
                  )}

                  {isEditMode && (
                    <button
                      type="button"
                      onClick={onEditProfile}
                      className="absolute inset-0 bg-[#080D1A]/65 backdrop-blur-sm flex flex-col items-center justify-center gap-2 text-white opacity-0 hover:opacity-100 transition-opacity"
                    >
                      <Camera className="h-7 w-7 text-cyan" />
                      <span className="text-xs font-semibold">Change Photo</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Floating Academic Chip */}
              <div className="absolute -bottom-3 -left-2 sm:-left-6 glass-card rounded-2xl px-4 py-2.5 flex items-center gap-2.5 shadow-xl animate-float-slow">
                <div className="h-9 w-9 rounded-xl bg-blue-500/15 border border-cyan/30 flex items-center justify-center text-cyan">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-semibold">{profile.university}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Class of {profile.expected_graduation}
                  </p>
                </div>
              </div>

              {/* Floating Focus Chip */}
              <div
                className="absolute top-6 -right-2 sm:-right-6 glass-card rounded-2xl px-3.5 py-2 flex items-center gap-2 shadow-xl animate-float-slow"
                style={{ animationDelay: "1.4s" }}
              >
                <span className="h-2 w-2 rounded-full bg-cyan shadow-[0_0_8px_#38BDF8]" />
                <span className="text-xs font-mono font-medium">
                  {profile.specialization}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
