import {
  Award,
  Code2,
  GraduationCap,
  LayoutGrid,
  Link2,
  Rocket,
  Route,
  Sparkles,
  Upload,
} from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type QuickAddAction =
  | "skill"
  | "certificate"
  | "project"
  | "journey"
  | "education"
  | "resume"
  | "social"
  | "custom_section";

interface QuickAddModalProps {
  onSelect: (action: QuickAddAction) => void;
}

const OPTIONS: Array<{
  action: QuickAddAction;
  title: string;
  description: string;
  icon: typeof Code2;
  accent: string;
}> = [
  {
    action: "skill",
    title: "Skill / Programming",
    description: "Type Python, C++, Power BI, Excel, React — auto icon & color!",
    icon: Code2,
    accent: "#38BDF8",
  },
  {
    action: "certificate",
    title: "Certificate / Award",
    description: "Upload image or PDF with issuer name and link.",
    icon: Award,
    accent: "#F59E0B",
  },
  {
    action: "project",
    title: "Project",
    description: "Showcase any app, analysis, model, or mini-project.",
    icon: Rocket,
    accent: "#8B5CF6",
  },
  {
    action: "custom_section",
    title: "New Custom Section",
    description: "Create ANY section: Languages, Workshops, Coding Profiles, Goals…",
    icon: LayoutGrid,
    accent: "#10B981",
  },
  {
    action: "journey",
    title: "Learning Milestone",
    description: "Record anything new you studied or completed.",
    icon: Route,
    accent: "#06B6D4",
  },
  {
    action: "education",
    title: "Education",
    description: "Add a degree, school, intermediate, or diploma.",
    icon: GraduationCap,
    accent: "#60A5FA",
  },
  {
    action: "resume",
    title: "Upload Resume PDF",
    description: "Replace your live downloadable CV anytime.",
    icon: Upload,
    accent: "#6366F1",
  },
  {
    action: "social",
    title: "Social / Profile Link",
    description: "LinkedIn, GitHub, LeetCode, Kaggle, Portfolio, etc.",
    icon: Link2,
    accent: "#14B8A6",
  },
];

export function QuickAddModal({ onSelect }: QuickAddModalProps) {
  const { isQuickAddOpen, setIsQuickAddOpen } = usePortfolio();

  return (
    <Dialog open={isQuickAddOpen} onOpenChange={setIsQuickAddOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-cyan mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Auto-Design Enabled
          </div>
          <DialogTitle className="text-2xl">What would you like to add?</DialogTitle>
          <DialogDescription>
            Nothing is fixed — pick any item below. Icons, colors, and card design are automatically generated for you!
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.action}
                type="button"
                onClick={() => {
                  setIsQuickAddOpen(false);
                  onSelect(opt.action);
                }}
                className="group text-left rounded-2xl border border-border/80 bg-background/60 dark:bg-[#0B1426]/80 hover:border-cyan/60 hover:bg-cyan/5 p-4 flex items-start gap-3.5 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div
                  className="h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor: `${opt.accent}1A`,
                    borderColor: `${opt.accent}4D`,
                    color: opt.accent,
                  }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-foreground group-hover:text-cyan transition-colors">
                    {opt.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {opt.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
