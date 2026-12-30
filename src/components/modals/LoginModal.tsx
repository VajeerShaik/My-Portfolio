import React, { useState } from "react";
import { AlertTriangle, KeyRound, Loader2, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabaseConfigError } from "@/lib/supabase";

export function LoginModal() {
  const {
    isLoginOpen,
    setIsLoginOpen,
    authMode,
    isOwner,
    signInOwner,
    enableLocalPreviewOwner,
    signOutOwner,
  } = usePortfolio();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await signInOwner(email, password);
      setIsLoginOpen(false);
      setPassword("");
      toast.success("Welcome back!", "Edit Portfolio mode is now enabled.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLocalPreview = () => {
    enableLocalPreviewOwner();
    setIsLoginOpen(false);
    toast.info(
      "Local Preview Mode Enabled",
      "Edits are saved in your browser. Connect Supabase (.env) for real cloud auth & persistence."
    );
  };

  return (
    <Dialog open={isLoginOpen} onOpenChange={setIsLoginOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-electric/25 via-cyan/25 to-violet-accent/25 border border-cyan/35 flex items-center justify-center text-cyan mb-3">
            <Lock className="h-5 w-5" />
          </div>
          <DialogTitle>Owner Portfolio Portal</DialogTitle>
          <DialogDescription>
            {isOwner
              ? "You are currently authenticated as the portfolio owner."
              : "Sign in to enable direct editing across every section of your portfolio."}
          </DialogDescription>
        </DialogHeader>

        {isOwner ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center gap-3 text-sm">
              <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
              <span>Owner mode is active. Use the bottom toolbar to toggle Edit Mode or read messages.</span>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsLoginOpen(false)}>
                Close
              </Button>
              <Button
                variant="destructive"
                onClick={async () => {
                  await signOutOwner();
                  setIsLoginOpen(false);
                  toast.info("Signed out", "All editing controls are now hidden.");
                }}
              >
                Log Out
              </Button>
            </div>
          </div>
        ) : authMode === "supabase" ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Connected to Supabase Auth &amp; Row Level Security
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="owner-email">Owner Email</Label>
              <Input
                id="owner-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="owner-password">Password</Label>
              <Input
                id="owner-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
            </div>

            <Button
              type="submit"
              variant="gradient"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying Owner Access...
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  Sign In as Owner
                </>
              )}
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 space-y-2 text-xs leading-relaxed">
              <div className="flex items-center gap-2 font-semibold text-amber-600 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Supabase Not Connected Yet
              </div>
              <p className="text-muted-foreground">
                {supabaseConfigError ??
                  "Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) to your root .env file and restart npm run dev."}
              </p>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Want to test every direct editing feature right now? Enter <strong>Local Preview Mode</strong> (changes persist in this browser&apos;s storage only — not secure for public hosting).
            </p>

            <div className="flex flex-col gap-2">
              <Button type="button" variant="gradient" onClick={handleLocalPreview}>
                <Sparkles className="h-4 w-4" />
                Try Local Preview Edit Mode
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsLoginOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
