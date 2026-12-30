import { useEffect, useState } from "react";
import { Lock, Menu, Moon, Pencil, Plus, Sun, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { usePortfolio } from "@/context/PortfolioContext";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { Button } from "@/components/ui/button";
import { cn, getInitials } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "journey", label: "Journey" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certificates" },
  { id: "contact", label: "Contact" },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { data, isOwner, isEditMode, toggleEditMode, setIsLoginOpen, setIsQuickAddOpen } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeId = useScrollSpy(NAV_ITEMS.map((item) => item.id), 130);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-40 transition-all duration-300",
        scrolled
          ? "bg-white/80 dark:bg-[#080D1A]/80 backdrop-blur-xl border-b border-border/70 shadow-lg shadow-black/5 dark:shadow-black/30"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <div className="section-container h-[72px] flex items-center justify-between gap-4">
        {/* Brand mark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("home");
          }}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-electric via-cyan to-violet-accent p-[1.5px] shadow-md shadow-cyan/20">
            <div className="h-full w-full rounded-[10px] bg-white dark:bg-[#080D1A] flex items-center justify-center font-display font-bold text-xs tracking-tight gradient-text">
              {getInitials(data.profile.full_name)}
            </div>
          </div>
          <div className="hidden sm:flex flex-col leading-none">
            <span className="font-display font-bold text-sm tracking-tight text-foreground group-hover:text-cyan transition-colors">
              {data.profile.full_name}
            </span>
            <span className="text-[10px] font-mono text-muted-foreground tracking-wider uppercase mt-0.5">
              Big Data Analytics
            </span>
          </div>
        </a>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-0.5 rounded-full border border-border/60 bg-white/50 dark:bg-[#101A32]/60 backdrop-blur-md p-1">
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-xs font-medium transition-all",
                  active
                    ? "bg-gradient-to-r from-electric to-cyan text-white shadow-sm shadow-blue-500/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="border border-border/60 bg-background/40"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-300" />
            ) : (
              <Moon className="h-4 w-4 text-blue-600" />
            )}
          </Button>

          {isOwner ? (
            <>
              <Button
                type="button"
                variant="gradient"
                size="sm"
                onClick={() => setIsQuickAddOpen(true)}
                className="hidden sm:inline-flex gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={toggleEditMode}
                className="hidden sm:inline-flex gap-1.5"
              >
                <Pencil className="h-3.5 w-3.5 text-cyan" />
                {isEditMode ? "Editing On" : "Manage"}
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsLoginOpen(true)}
              className="hidden sm:inline-flex gap-1.5 text-xs"
            >
              <Lock className="h-3.5 w-3.5 text-cyan" />
              Owner Login
            </Button>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden border border-border/60 bg-background/40"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-b border-border bg-white/95 dark:bg-[#080D1A]/95 backdrop-blur-2xl animate-fade-in">
          <div className="section-container py-4 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={cn(
                  "px-4 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  activeId === item.id
                    ? "bg-cyan/15 text-cyan border border-cyan/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                {item.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-border/60 flex items-center gap-2">
              {isOwner ? (
                <Button
                  type="button"
                  variant={isEditMode ? "gradient" : "outline"}
                  className="w-full"
                  onClick={() => {
                    toggleEditMode();
                    setMobileOpen(false);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                  {isEditMode ? "Disable Edit Mode" : "Enable Edit Mode"}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false);
                    setIsLoginOpen(true);
                  }}
                >
                  <Lock className="h-4 w-4 text-cyan" />
                  Owner Login
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
