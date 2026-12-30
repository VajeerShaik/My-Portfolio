import type { PortfolioDataSnapshot } from "@/types/portfolio";

export const PROFILE_ID = "00000000-0000-0000-0000-000000000001";

/**
 * Initial portfolio data strictly matching the owner's real profile.
 * ZERO fake projects, certificates, achievements, or completed learning milestones.
 */
export const INITIAL_PORTFOLIO_DATA: PortfolioDataSnapshot = {
  profile: {
    id: PROFILE_ID,
    user_id: null,
    is_owner: false,
    full_name: "Shaik Vajeer Babu",
    greeting: "Hello, I'm Shaik Vajeer Babu.",
    headline: "ASPIRING DATA SCIENTIST",
    tagline: "Turning Data Into Intelligence. Exploring Technology. Building the Future.",
    subtitle: "B.Tech Student | Big Data Analytics | Python | Data Science | AI & Machine Learning.",
    short_intro:
      "B.Tech student specializing in Big Data Analytics at Parul University, passionately learning Python, Data Science, AI, and Machine Learning to solve real-world problems.",
    about_text:
      "I am a passionate B.Tech student specializing in Big Data Analytics at Parul University. I am interested in Python programming, Data Science, Artificial Intelligence, Machine Learning and Big Data technologies. I enjoy learning new technologies, improving my technical knowledge and exploring innovative solutions to real-world problems.",
    degree: "Bachelor of Technology (B.Tech)",
    specialization: "Big Data Analytics",
    university: "Parul University",
    expected_graduation: "2028",
    location: "India",
    availability_status: "Open to Learning & Internships",
    contact_email: "your.email@example.com",
    profile_photo_url: null,
  },

  skillCategories: [
    {
      id: "10000000-0000-0000-0000-000000000001",
      name: "Programming",
      description: "Core languages for problem-solving, scripting, and data querying",
      icon: "Code2",
      color: "#38BDF8",
      sort_order: 0,
    },
    {
      id: "10000000-0000-0000-0000-000000000002",
      name: "Big Data",
      description: "Distributed storage and large-scale data processing ecosystems",
      icon: "HardDrive",
      color: "#2563EB",
      sort_order: 1,
    },
    {
      id: "10000000-0000-0000-0000-000000000003",
      name: "Data Analytics",
      description: "Transforming raw datasets into structured insights and visuals",
      icon: "BarChart3",
      color: "#06B6D4",
      sort_order: 2,
    },
    {
      id: "10000000-0000-0000-0000-000000000004",
      name: "Artificial Intelligence",
      description: "Modern AI paradigms including LLMs, retrieval, and language",
      icon: "Brain",
      color: "#8B5CF6",
      sort_order: 3,
    },
    {
      id: "10000000-0000-0000-0000-000000000005",
      name: "Machine Learning",
      description: "Building, training, and evaluating predictive models",
      icon: "Cpu",
      color: "#6366F1",
      sort_order: 4,
    },
    {
      id: "10000000-0000-0000-0000-000000000006",
      name: "Database",
      description: "Relational database design, querying, and storage systems",
      icon: "Database",
      color: "#0EA5E9",
      sort_order: 5,
    },
    {
      id: "10000000-0000-0000-0000-000000000007",
      name: "Tools",
      description: "Developer workflow, version control, notebooks, and apps",
      icon: "Wrench",
      color: "#3B82F6",
      sort_order: 6,
    },
  ],

  skills: [
    // Programming
    { id: "20000000-0000-0000-0000-000000000001", category_id: "10000000-0000-0000-0000-000000000001", name: "Python", icon: "Terminal", custom_icon_url: null, sort_order: 0 },
    { id: "20000000-0000-0000-0000-000000000002", category_id: "10000000-0000-0000-0000-000000000001", name: "Java", icon: "Coffee", custom_icon_url: null, sort_order: 1 },
    { id: "20000000-0000-0000-0000-000000000003", category_id: "10000000-0000-0000-0000-000000000001", name: "C", icon: "Code2", custom_icon_url: null, sort_order: 2 },
    { id: "20000000-0000-0000-0000-000000000004", category_id: "10000000-0000-0000-0000-000000000001", name: "SQL", icon: "Database", custom_icon_url: null, sort_order: 3 },

    // Big Data
    { id: "20000000-0000-0000-0000-000000000005", category_id: "10000000-0000-0000-0000-000000000002", name: "Hadoop", icon: "Server", custom_icon_url: null, sort_order: 0 },
    { id: "20000000-0000-0000-0000-000000000006", category_id: "10000000-0000-0000-0000-000000000002", name: "HDFS", icon: "HardDrive", custom_icon_url: null, sort_order: 1 },
    { id: "20000000-0000-0000-0000-000000000007", category_id: "10000000-0000-0000-0000-000000000002", name: "MapReduce", icon: "Workflow", custom_icon_url: null, sort_order: 2 },

    // Data Analytics
    { id: "20000000-0000-0000-0000-000000000008", category_id: "10000000-0000-0000-0000-000000000003", name: "Data Analysis", icon: "LineChart", custom_icon_url: null, sort_order: 0 },
    { id: "20000000-0000-0000-0000-000000000009", category_id: "10000000-0000-0000-0000-000000000003", name: "Data Cleaning", icon: "Filter", custom_icon_url: null, sort_order: 1 },
    { id: "20000000-0000-0000-0000-000000000010", category_id: "10000000-0000-0000-0000-000000000003", name: "Data Processing", icon: "Cog", custom_icon_url: null, sort_order: 2 },
    { id: "20000000-0000-0000-0000-000000000011", category_id: "10000000-0000-0000-0000-000000000003", name: "Data Visualization", icon: "PieChart", custom_icon_url: null, sort_order: 3 },

    // Artificial Intelligence
    { id: "20000000-0000-0000-0000-000000000012", category_id: "10000000-0000-0000-0000-000000000004", name: "Generative AI", icon: "Sparkles", custom_icon_url: null, sort_order: 0 },
    { id: "20000000-0000-0000-0000-000000000013", category_id: "10000000-0000-0000-0000-000000000004", name: "RAG", icon: "SearchCode", custom_icon_url: null, sort_order: 1 },
    { id: "20000000-0000-0000-0000-000000000014", category_id: "10000000-0000-0000-0000-000000000004", name: "NLP", icon: "MessageSquareCode", custom_icon_url: null, sort_order: 2 },

    // Machine Learning
    { id: "20000000-0000-0000-0000-000000000015", category_id: "10000000-0000-0000-0000-000000000005", name: "Machine Learning", icon: "BrainCircuit", custom_icon_url: null, sort_order: 0 },
    { id: "20000000-0000-0000-0000-000000000016", category_id: "10000000-0000-0000-0000-000000000005", name: "Model Training", icon: "Activity", custom_icon_url: null, sort_order: 1 },
    { id: "20000000-0000-0000-0000-000000000017", category_id: "10000000-0000-0000-0000-000000000005", name: "Model Evaluation", icon: "Gauge", custom_icon_url: null, sort_order: 2 },

    // Database
    { id: "20000000-0000-0000-0000-000000000018", category_id: "10000000-0000-0000-0000-000000000006", name: "MySQL", icon: "Database", custom_icon_url: null, sort_order: 0 },
    { id: "20000000-0000-0000-0000-000000000019", category_id: "10000000-0000-0000-0000-000000000006", name: "PostgreSQL", icon: "Table2", custom_icon_url: null, sort_order: 1 },
    { id: "20000000-0000-0000-0000-000000000020", category_id: "10000000-0000-0000-0000-000000000006", name: "SQLite", icon: "FileCode2", custom_icon_url: null, sort_order: 2 },

    // Tools
    { id: "20000000-0000-0000-0000-000000000021", category_id: "10000000-0000-0000-0000-000000000007", name: "Git", icon: "GitBranch", custom_icon_url: null, sort_order: 0 },
    { id: "20000000-0000-0000-0000-000000000022", category_id: "10000000-0000-0000-0000-000000000007", name: "GitHub", icon: "Github", custom_icon_url: null, sort_order: 1 },
    { id: "20000000-0000-0000-0000-000000000023", category_id: "10000000-0000-0000-0000-000000000007", name: "VS Code", icon: "Laptop", custom_icon_url: null, sort_order: 2 },
    { id: "20000000-0000-0000-0000-000000000024", category_id: "10000000-0000-0000-0000-000000000007", name: "Jupyter Notebook", icon: "BookOpen", custom_icon_url: null, sort_order: 3 },
    { id: "20000000-0000-0000-0000-000000000025", category_id: "10000000-0000-0000-0000-000000000007", name: "Streamlit", icon: "LayoutDashboard", custom_icon_url: null, sort_order: 4 },
  ],

  projects: [],
  learningJourney: [],

  education: [
    {
      id: "00000000-0000-0000-0000-000000000101",
      degree: "Bachelor of Technology (B.Tech)",
      specialization: "Big Data Analytics",
      institution: "Parul University",
      start_year: "2024",
      end_year: "2028",
      status: "Expected Graduation: 2028",
      description:
        "Focusing on Big Data Analytics, Python programming, Data Science foundations, Artificial Intelligence, Machine Learning, and Database Systems.",
      grade: null,
      sort_order: 0,
    },
  ],

  certifications: [],
  resumes: [],

  socialLinks: [
    {
      id: "30000000-0000-0000-0000-000000000001",
      platform: "LinkedIn",
      label: "Connect on LinkedIn",
      url: "https://linkedin.com/in/your-profile",
      icon: "Linkedin",
      is_placeholder: true,
      sort_order: 0,
    },
    {
      id: "30000000-0000-0000-0000-000000000002",
      platform: "GitHub",
      label: "Explore My Code",
      url: "https://github.com/your-username",
      icon: "Github",
      is_placeholder: true,
      sort_order: 1,
    },
    {
      id: "30000000-0000-0000-0000-000000000003",
      platform: "Email",
      label: "Send an Email",
      url: "mailto:your.email@example.com",
      icon: "Mail",
      is_placeholder: true,
      sort_order: 2,
    },
    {
      id: "30000000-0000-0000-0000-000000000004",
      platform: "Instagram",
      label: "Follow on Instagram",
      url: "https://instagram.com/your-handle",
      icon: "Instagram",
      is_placeholder: true,
      sort_order: 3,
    },
  ],

  contactMessages: [],
  customSections: [],
};
