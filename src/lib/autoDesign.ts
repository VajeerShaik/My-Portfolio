import { CATEGORY_COLORS } from "@/lib/icons";
import type { SkillCategory } from "@/types/portfolio";

interface AutoStyle {
  icon: string;
  color: string;
}

const KEYWORD_ICON_RULES: Array<{ keywords: string[]; icon: string; color: string }> = [
  // Programming languages
  { keywords: ["python", "django", "flask", "fastapi", "pytest"], icon: "Terminal", color: "#38BDF8" },
  { keywords: ["java", "spring", "kotlin"], icon: "Coffee", color: "#F59E0B" },
  { keywords: ["c++", "cpp", "rust", "go", "golang", "c#", "csharp", "swift", "programming", "coding", "dsa", "algorithm"], icon: "Code2", color: "#38BDF8" },
  { keywords: ["javascript", "typescript", "node", "react", "next", "vue", "angular", "html", "css", "tailwind", "frontend", "web"], icon: "Braces", color: "#60A5FA" },
  { keywords: ["php", "ruby", "perl", "shell", "bash", "powershell"], icon: "Terminal", color: "#22D3EE" },

  // Data / Analytics / BI
  { keywords: ["power bi", "powerbi", "tableau", "looker", "dashboard", "visualization", "viz", "bi"], icon: "BarChart3", color: "#06B6D4" },
  { keywords: ["excel", "sheet", "spreadsheet", "analysis", "analytics", "statistics", "stats", "pandas", "numpy"], icon: "LineChart", color: "#14B8A6" },
  { keywords: ["sql", "mysql", "postgres", "postgresql", "sqlite", "oracle", "mongo", "mongodb", "redis", "database", "db", "firebase", "supabase"], icon: "Database", color: "#0EA5E9" },
  { keywords: ["hadoop", "hdfs", "spark", "pyspark", "kafka", "hive", "snowflake", "databricks", "big data", "etl", "airflow"], icon: "HardDrive", color: "#2563EB" },
  { keywords: ["mapreduce", "pipeline", "workflow", "automation", "n8n", "zapier"], icon: "Workflow", color: "#3B82F6" },
  { keywords: ["clean", "filter", "wrangl", "preprocess"], icon: "Filter", color: "#06B6D4" },
  { keywords: ["chart", "plot", "matplotlib", "seaborn", "plotly"], icon: "PieChart", color: "#38BDF8" },

  // AI / ML
  { keywords: ["ai", "gen ai", "generative", "llm", "gpt", "gemini", "claude", "openai", "prompt", "langchain"], icon: "Sparkles", color: "#8B5CF6" },
  { keywords: ["nlp", "rag", "text", "chatbot", "language model"], icon: "MessageSquareCode", color: "#A855F7" },
  { keywords: ["ml", "machine learning", "deep learning", "neural", "pytorch", "tensorflow", "keras", "scikit", "sklearn", "model"], icon: "BrainCircuit", color: "#6366F1" },
  { keywords: ["agent", "robot", "bot"], icon: "Bot", color: "#8B5CF6" },

  // Cloud / DevOps / Tools
  { keywords: ["aws", "azure", "gcp", "cloud", "vercel", "netlify", "heroku", "cloudflare"], icon: "Cloud", color: "#0EA5E9" },
  { keywords: ["docker", "kubernetes", "k8s", "container"], icon: "Boxes", color: "#2563EB" },
  { keywords: ["git", "gitlab", "bitbucket"], icon: "GitBranch", color: "#F97316" },
  { keywords: ["github"], icon: "Github", color: "#94A3B8" },
  { keywords: ["linux", "ubuntu", "server", "devops", "ci/cd", "nginx"], icon: "Server", color: "#10B981" },
  { keywords: ["vscode", "vs code", "ide", "intellij", "pycharm", "eclipse", "cursor", "laptop"], icon: "Laptop", color: "#38BDF8" },
  { keywords: ["jupyter", "notebook", "colab", "kaggle", "course", "book", "study", "learn", "reading"], icon: "BookOpen", color: "#38BDF8" },
  { keywords: ["streamlit", "gradio", "app", "ui", "ux", "figma", "canva", "design"], icon: "Palette", color: "#A855F7" },
  { keywords: ["security", "cyber", "auth", "hack", "network"], icon: "Shield", color: "#10B981" },

  // Achievements / Custom sections / General life
  { keywords: ["certificate", "cert", "award", "prize", "badge", "medal", "win", "winner", "hackathon", "rank", "honor", "achievement"], icon: "Award", color: "#F59E0B" },
  { keywords: ["workshop", "event", "seminar", "conference", "bootcamp", "training", "internship", "experience", "work", "job"], icon: "Briefcase", color: "#38BDF8" },
  { keywords: ["language", "english", "telugu", "hindi", "tamil", "spanish", "french", "speak"], icon: "Globe", color: "#14B8A6" },
  { keywords: ["goal", "plan", "target", "future", "roadmap", "dream", "project", "launch"], icon: "Rocket", color: "#8B5CF6" },
  { keywords: ["education", "college", "university", "school", "degree", "b.tech", "btech"], icon: "GraduationCap", color: "#38BDF8" },
  { keywords: ["math", "calculus", "algebra", "sigma", "probability"], icon: "Sigma", color: "#6366F1" },
  { keywords: ["leetcode", "codechef", "codeforces", "hackerrank", "gfg", "competitive", "contest"], icon: "Zap", color: "#F59E0B" },
  { keywords: ["interest", "hobby", "passion", "club", "volunteer", "community"], icon: "Compass", color: "#10B981" },
];

function stableHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/**
 * Automatically picks a harmonious icon + accent color for ANY skill,
 * programming language, custom section, or item the user types.
 */
export function autoDesignFromText(text: string): AutoStyle {
  const lower = text.trim().toLowerCase();
  if (!lower) {
    return { icon: "Sparkles", color: "#38BDF8" };
  }

  for (const rule of KEYWORD_ICON_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return { icon: rule.icon, color: rule.color };
    }
  }

  const fallbackIcons = [
    "Sparkles",
    "Code2",
    "Layers",
    "Zap",
    "Rocket",
    "Compass",
    "Boxes",
    "TrendingUp",
    "Cpu",
    "Globe",
  ];
  const hash = stableHash(lower);
  return {
    icon: fallbackIcons[hash % fallbackIcons.length],
    color: CATEGORY_COLORS[hash % CATEGORY_COLORS.length],
  };
}

/**
 * Suggests the best matching existing category ID for a newly typed skill,
 * or returns undefined if the user should pick / create a category.
 */
export function suggestCategoryId(
  skillName: string,
  categories: SkillCategory[]
): string | undefined {
  const lower = skillName.trim().toLowerCase();
  if (!lower || categories.length === 0) return undefined;

  const findCat = (hints: string[]) =>
    categories.find((c) => hints.some((h) => c.name.toLowerCase().includes(h)))?.id;

  if (
    ["python", "java", "c++", "cpp", "rust", "go", "javascript", "typescript", "kotlin", "php", "ruby", "swift", "dart", "scala", "html", "css", "react", "node", "django", "flask", "spring"].some((k) =>
      lower.includes(k)
    )
  ) {
    return findCat(["programming", "language", "development", "coding"]);
  }

  if (
    ["power bi", "tableau", "excel", "pandas", "numpy", "looker", "matplotlib", "seaborn", "plotly", "visualization", "analytics", "statistics", "data"].some((k) =>
      lower.includes(k)
    )
  ) {
    return findCat(["data analytics", "analytics", "data"]);
  }

  if (
    ["hadoop", "spark", "pyspark", "kafka", "hive", "hdfs", "mapreduce", "airflow", "snowflake", "databricks", "big data"].some((k) =>
      lower.includes(k)
    )
  ) {
    return findCat(["big data", "data"]);
  }

  if (
    ["ai", "llm", "gpt", "gemini", "rag", "nlp", "prompt", "langchain", "chatbot", "generative"].some((k) =>
      lower.includes(k)
    )
  ) {
    return findCat(["artificial intelligence", "ai"]);
  }

  if (
    ["ml", "machine learning", "deep learning", "tensorflow", "pytorch", "keras", "scikit", "xgboost", "regression", "neural"].some((k) =>
      lower.includes(k)
    )
  ) {
    return findCat(["machine learning", "ml"]);
  }

  if (
    ["sql", "mysql", "postgres", "sqlite", "mongo", "redis", "oracle", "supabase", "firebase", "database"].some((k) =>
      lower.includes(k)
    )
  ) {
    return findCat(["database", "db"]);
  }

  if (
    ["git", "github", "docker", "kubernetes", "aws", "azure", "gcp", "linux", "vs code", "vscode", "jupyter", "colab", "streamlit", "figma", "postman", "canva", "notion"].some((k) =>
      lower.includes(k)
    )
  ) {
    return findCat(["tool", "cloud", "devops"]);
  }

  return undefined;
}
