import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  FolderPlus,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { autoDesignFromText, suggestCategoryId } from "@/lib/autoDesign";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Reveal } from "@/components/common/Reveal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DynamicIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { Skill, SkillCategory } from "@/types/portfolio";

interface SkillsSectionProps {
  onAddSkill: (defaultCategoryId?: string) => void;
  onEditSkill: (skill: Skill) => void;
  onAddCategory: () => void;
  onEditCategory: (category: SkillCategory) => void;
}

export function SkillsSection({
  onAddSkill,
  onEditSkill,
  onAddCategory,
  onEditCategory,
}: SkillsSectionProps) {
  const {
    data,
    isEditMode,
    addSkillsBulk,
    addSkillCategory,
    deleteSkill,
    deleteSkillCategory,
    reorderSkillsInCategory,
  } = usePortfolio();
  const toast = useToast();

  const [quickInput, setQuickInput] = useState("");
  const [quickCategoryId, setQuickCategoryId] = useState("");
  const [isQuickAdding, setIsQuickAdding] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [deleteSkillTarget, setDeleteSkillTarget] = useState<Skill | null>(null);
  const [deleteCatTarget, setDeleteCatTarget] = useState<SkillCategory | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    return data.skillCategories
      .filter((cat) => selectedCategoryId === "all" || cat.id === selectedCategoryId)
      .map((cat) => {
        const catSkills = data.skills
          .filter((s) => s.category_id === cat.id)
          .sort((a, b) => a.sort_order - b.sort_order);

        const matchingSkills = normalizedQuery
          ? catSkills.filter(
              (s) =>
                s.name.toLowerCase().includes(normalizedQuery) ||
                cat.name.toLowerCase().includes(normalizedQuery)
            )
          : catSkills;

        return { category: cat, skills: matchingSkills, totalInCat: catSkills.length };
      })
      .filter(({ skills, category }) => {
        if (isEditMode && !normalizedQuery) return true;
        if (normalizedQuery) return skills.length > 0 || category.name.toLowerCase().includes(normalizedQuery);
        return skills.length > 0 || selectedCategoryId === category.id;
      });
  }, [data.skillCategories, data.skills, selectedCategoryId, normalizedQuery, isEditMode]);

  const handleMoveSkill = async (categoryId: string, skillId: string, direction: -1 | 1) => {
    const ordered = data.skills
      .filter((s) => s.category_id === categoryId)
      .sort((a, b) => a.sort_order - b.sort_order);
    const index = ordered.findIndex((s) => s.id === skillId);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= ordered.length) return;
    const copy = [...ordered];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    try {
      await reorderSkillsInCategory(
        categoryId,
        copy.map((s) => s.id)
      );
    } catch (err) {
      toast.error("Could not reorder", err instanceof Error ? err.message : undefined);
    }
  };

  const confirmDeleteSkill = async () => {
    if (!deleteSkillTarget) return;
    setIsDeleting(true);
    try {
      await deleteSkill(deleteSkillTarget.id);
      toast.success("Skill removed", `${deleteSkillTarget.name} was deleted.`);
      setDeleteSkillTarget(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  const confirmDeleteCategory = async () => {
    if (!deleteCatTarget) return;
    setIsDeleting(true);
    try {
      await deleteSkillCategory(deleteCatTarget.id);
      if (selectedCategoryId === deleteCatTarget.id) setSelectedCategoryId("all");
      toast.success("Category removed", `${deleteCatTarget.name} and its skills were deleted.`);
      setDeleteCatTarget(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleInstantAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const names = quickInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) return;

    setIsQuickAdding(true);
    try {
      let targetCatId = quickCategoryId;
      if (!targetCatId) {
        targetCatId =
          suggestCategoryId(names[0], data.skillCategories) ??
          data.skillCategories[0]?.id ??
          "";
      }
      if (!targetCatId) {
        const created = await addSkillCategory({
          name: "General Skills",
          description: null,
          icon: "Sparkles",
          color: "#38BDF8",
        });
        targetCatId = created.id;
      }

      await addSkillsBulk(
        names.map((item) => {
          const st = autoDesignFromText(item);
          return {
            name: item,
            category_id: targetCatId,
            icon: st.icon,
            custom_icon_url: null,
          };
        })
      );

      setQuickInput("");
      toast.success(
        names.length === 1 ? `"${names[0]}" added!` : `${names.length} skills added!`,
        "Auto-styled with matching icons inside your portfolio."
      );
    } catch (err) {
      toast.error("Could not add skill", err instanceof Error ? err.message : undefined);
    } finally {
      setIsQuickAdding(false);
    }
  };

  return (
    <section id="skills" className="py-24 relative">
      <div className="section-container">
        <SectionHeader
          badge="Skills & Technologies"
          title="Languages, Tools &"
          highlight="Growing Skills"
          subtitle="A flexible space to showcase programming languages, frameworks, tools, analytics, or anything you learn — automatically designed."
          actions={
            isEditMode ? (
              <>
                <Button type="button" variant="gradient" size="sm" onClick={() => onAddSkill()}>
                  <Plus className="h-4 w-4" />
                  Add Skill
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={onAddCategory}>
                  <FolderPlus className="h-4 w-4 text-cyan" />
                  New Category
                </Button>
              </>
            ) : undefined
          }
        />

        {/* Super-Simple Instant Add Bar (Visible in Edit Mode) */}
        {isEditMode && (
          <Reveal className="mb-8">
            <form
              onSubmit={handleInstantAdd}
              className="glass-card glow-border rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center gap-3"
            >
              <div className="flex items-center gap-2 text-cyan shrink-0">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-mono uppercase tracking-wider font-semibold">
                  Instant Add
                </span>
              </div>
              <Input
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Type ANY skill(s) separated by commas — e.g. Power BI, C++, React, Docker..."
                className="flex-1"
              />
              <select
                value={quickCategoryId}
                onChange={(e) => setQuickCategoryId(e.target.value)}
                className="h-10 rounded-xl border border-input bg-background/80 dark:bg-[#080D1A] px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan/60 md:w-48"
                aria-label="Category for quick add"
              >
                <option value="">Auto-Pick Category</option>
                {data.skillCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <Button
                type="submit"
                variant="gradient"
                disabled={isQuickAdding || !quickInput.trim()}
                className="shrink-0"
              >
                {isQuickAdding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Add Now
              </Button>
            </form>
          </Reveal>
        )}

        {/* Search & Category Filter Bar */}
        <Reveal className="mb-10 space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative max-w-md w-full">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills or categories (e.g., Python, Hadoop, SQL)..."
                className="pl-10 pr-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
              <span className="px-2.5 py-1 rounded-lg border border-border/70 bg-background/50">
                {data.skillCategories.length} Categories
              </span>
              <span className="px-2.5 py-1 rounded-lg border border-cyan/25 bg-cyan/10 text-cyan-700 dark:text-cyan">
                {data.skills.length} Skills
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all",
                selectedCategoryId === "all"
                  ? "bg-gradient-to-r from-electric to-cyan text-white border-transparent shadow-sm shadow-blue-500/30"
                  : "border-border bg-background/50 text-muted-foreground hover:text-foreground hover:border-cyan/50"
              )}
            >
              All Categories
            </button>
            {data.skillCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all inline-flex items-center gap-1.5",
                  selectedCategoryId === cat.id
                    ? "bg-gradient-to-r from-electric to-cyan text-white border-transparent shadow-sm shadow-blue-500/30"
                    : "border-border bg-background/50 text-muted-foreground hover:text-foreground hover:border-cyan/50"
                )}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: selectedCategoryId === cat.id ? "#FFFFFF" : cat.color }}
                />
                {cat.name}
              </button>
            ))}
          </div>
        </Reveal>

        {/* Category Cards Grid */}
        {filteredCategories.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center">
            <Search className="h-10 w-10 text-cyan/60 mx-auto mb-3" />
            <h3 className="text-lg font-semibold">No matching skills found</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Try a different keyword or reset the category filter.
            </p>
            {searchQuery && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategoryId("all");
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredCategories.map(({ category, skills }, idx) => (
              <Reveal key={category.id} delay={Math.min(idx * 0.05, 0.25)}>
                <div className="glass-card-hover rounded-2xl p-6 h-full flex flex-col">
                  {/* Category Header */}
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="h-11 w-11 rounded-xl flex items-center justify-center border shrink-0"
                        style={{
                          backgroundColor: `${category.color}1F`,
                          borderColor: `${category.color}4D`,
                          color: category.color,
                        }}
                      >
                        <DynamicIcon name={category.icon} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-lg tracking-tight truncate uppercase">
                          {category.name}
                        </h3>
                        <p className="text-[11px] font-mono text-muted-foreground">
                          {skills.length} {skills.length === 1 ? "skill" : "skills"}
                        </p>
                      </div>
                    </div>

                    {isEditMode && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditCategory(category)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-cyan hover:bg-cyan/10 transition-colors"
                          aria-label={`Edit ${category.name} category`}
                          title="Rename or edit category"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteCatTarget(category)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          aria-label={`Delete ${category.name} category`}
                          title="Delete category"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {category.description && (
                    <p className="text-xs text-muted-foreground leading-relaxed mb-5">
                      {category.description}
                    </p>
                  )}

                  {/* Skill items (no fake percentages or progress bars!) */}
                  <div className="flex flex-wrap gap-2.5 flex-1 content-start">
                    {skills.map((skill, sIdx) => (
                      <div
                        key={skill.id}
                        className="group/skill inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/70 dark:bg-[#080D1A]/75 px-3 py-2 text-sm font-medium transition-all hover:border-cyan/50 hover:bg-cyan/5"
                      >
                        {skill.custom_icon_url ? (
                          <img
                            src={skill.custom_icon_url}
                            alt={skill.name}
                            className="h-4 w-4 rounded object-contain shrink-0"
                          />
                        ) : (
                          <DynamicIcon
                            name={skill.icon}
                            className="h-4 w-4 shrink-0"
                            style={{ color: category.color }}
                          />
                        )}
                        <span>{skill.name}</span>

                        {isEditMode && (
                          <div className="inline-flex items-center gap-0.5 ml-1 pl-1.5 border-l border-border/70">
                            {!normalizedQuery && (
                              <>
                                <button
                                  type="button"
                                  disabled={sIdx === 0}
                                  onClick={() => handleMoveSkill(category.id, skill.id, -1)}
                                  className="p-0.5 text-muted-foreground hover:text-cyan disabled:opacity-25"
                                  title="Move left/up"
                                  aria-label={`Move ${skill.name} earlier`}
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={sIdx === skills.length - 1}
                                  onClick={() => handleMoveSkill(category.id, skill.id, 1)}
                                  className="p-0.5 text-muted-foreground hover:text-cyan disabled:opacity-25"
                                  title="Move right/down"
                                  aria-label={`Move ${skill.name} later`}
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => onEditSkill(skill)}
                              className="p-0.5 text-muted-foreground hover:text-cyan"
                              title="Edit or move skill"
                              aria-label={`Edit ${skill.name}`}
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteSkillTarget(skill)}
                              className="p-0.5 text-muted-foreground hover:text-rose-400"
                              title="Delete skill"
                              aria-label={`Delete ${skill.name}`}
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}

                    {skills.length === 0 && (
                      <p className="text-xs italic text-muted-foreground">
                        No skills added to this category yet.
                      </p>
                    )}
                  </div>

                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => onAddSkill(category.id)}
                      className="mt-5 w-full rounded-xl border border-dashed border-cyan/35 bg-cyan/5 hover:bg-cyan/10 py-2 text-xs font-semibold text-cyan-700 dark:text-cyan flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Skill to {category.name}
                    </button>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        )}

        {isEditMode && (
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <GripVertical className="h-3.5 w-3.5 text-cyan" />
            <span>
              Tip: Click the pencil icon on any skill to rename it, change its icon, upload a custom icon, or move it to another category.
            </span>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteSkillTarget)}
        onOpenChange={(open) => !open && setDeleteSkillTarget(null)}
        title={`Delete "${deleteSkillTarget?.name}"?`}
        description="This skill will be permanently removed from your portfolio."
        onConfirm={confirmDeleteSkill}
        isLoading={isDeleting}
      />

      <ConfirmDialog
        open={Boolean(deleteCatTarget)}
        onOpenChange={(open) => !open && setDeleteCatTarget(null)}
        title={`Delete category "${deleteCatTarget?.name}"?`}
        description="Deleting this category will also remove every skill inside it. You can move skills to another category first if needed."
        onConfirm={confirmDeleteCategory}
        isLoading={isDeleting}
      />
    </section>
  );
}
