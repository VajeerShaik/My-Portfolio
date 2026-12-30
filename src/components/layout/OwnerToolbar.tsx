import { LogOut, Mail, Pencil, Plus, ShieldCheck, Sparkles } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export function OwnerToolbar() {
  const {
    isOwner,
    isEditMode,
    setIsEditMode,
    authMode,
    unreadMessageCount,
    setIsMessagesOpen,
    setIsQuickAddOpen,
    signOutOwner,
  } = usePortfolio();
  const toast = useToast();

  if (!isOwner) return null;

  const handleLogout = async () => {
    await signOutOwner();
    toast.info("Signed out", "Portfolio returned to public view mode.");
  };

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-2rem)] max-w-3xl">
      <div className="rounded-2xl border border-cyan/40 bg-white/95 dark:bg-[#0B1328]/95 backdrop-blur-2xl shadow-2xl shadow-blue-950/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-cyan/15 border border-cyan/35 flex items-center justify-center text-cyan">
            {authMode === "supabase" ? (
              <ShieldCheck className="h-4 w-4" />
            ) : (
              <Sparkles className="h-4 w-4 text-amber-400" />
            )}
          </div>
          <div className="leading-tight">
            <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              Owner Mode
              <span
                className={
                  authMode === "supabase"
                    ? "text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 dark:text-emerald-300 border border-emerald-500/30"
                    : "text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30"
                }
              >
                {authMode === "supabase" ? "Supabase Live" : "Local Preview"}
              </span>
            </p>
            <p className="text-[11px] text-muted-foreground">
              {isEditMode
                ? "Direct editing enabled across all sections"
                : "Viewing portfolio as public visitors see it"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <Button
            type="button"
            variant="gradient"
            size="sm"
            onClick={() => setIsQuickAddOpen(true)}
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>Quick Add</span>
          </Button>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-medium px-2.5 py-1.5 rounded-xl bg-muted/60 border border-border/60">
            <Pencil className="h-3.5 w-3.5 text-cyan" />
            <span className="hidden sm:inline">Edit Mode</span>
            <Switch
              checked={isEditMode}
              onCheckedChange={setIsEditMode}
              aria-label="Toggle edit portfolio mode"
            />
          </label>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsMessagesOpen(true)}
            className="relative"
          >
            <Mail className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Messages</span>
            {unreadMessageCount > 0 && (
              <span className="ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-cyan text-[#080D1A] text-[10px] font-bold px-1.5">
                {unreadMessageCount}
              </span>
            )}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-rose-500 dark:text-rose-400 hover:bg-rose-500/10 hover:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
