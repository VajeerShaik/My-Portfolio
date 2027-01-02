import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { INITIAL_PORTFOLIO_DATA } from "@/lib/initialData";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { generateId } from "@/lib/utils";
import type {
  Certification,
  ContactMessage,
  CustomSection,
  CustomSectionItem,
  Education,
  LearningMilestone,
  PortfolioDataSnapshot,
  Profile,
  Project,
  ResumeItem,
  Skill,
  SkillCategory,
  SocialLink,
} from "@/types/portfolio";

const LOCAL_STORAGE_KEY = "svb_portfolio_local_v1";
const LOCAL_AUTH_KEY = "svb_portfolio_local_owner_session";

function loadLocalSnapshot(): PortfolioDataSnapshot {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return INITIAL_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioDataSnapshot>;
    return {
      profile: { ...INITIAL_PORTFOLIO_DATA.profile, ...(parsed.profile ?? {}) },
      skillCategories: Array.isArray(parsed.skillCategories)
        ? parsed.skillCategories
        : INITIAL_PORTFOLIO_DATA.skillCategories,
      skills: Array.isArray(parsed.skills) ? parsed.skills : INITIAL_PORTFOLIO_DATA.skills,
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      learningJourney: Array.isArray(parsed.learningJourney) ? parsed.learningJourney : [],
      education: Array.isArray(parsed.education)
        ? parsed.education
        : INITIAL_PORTFOLIO_DATA.education,
      certifications: Array.isArray(parsed.certifications) ? parsed.certifications : [],
      resumes: Array.isArray(parsed.resumes) ? parsed.resumes : [],
      socialLinks: Array.isArray(parsed.socialLinks)
        ? parsed.socialLinks
        : INITIAL_PORTFOLIO_DATA.socialLinks,
      contactMessages: Array.isArray(parsed.contactMessages) ? parsed.contactMessages : [],
      customSections: Array.isArray(parsed.customSections) ? parsed.customSections : [],
    };
  } catch {
    return INITIAL_PORTFOLIO_DATA;
  }
}

function saveLocalSnapshot(snapshot: PortfolioDataSnapshot) {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(snapshot));
  } catch (err) {
    throw new Error(
      err instanceof Error
        ? `Could not save changes locally (browser storage may be full): ${err.message}`
        : "Browser storage is full. Connect Supabase Storage for larger files."
    );
  }
}

interface PortfolioContextValue {
  data: PortfolioDataSnapshot;
  isLoading: boolean;
  dataError: string | null;
  authMode: "supabase" | "local";
  user: User | null;
  isOwner: boolean;
  isEditMode: boolean;
  setIsEditMode: (value: boolean) => void;
  toggleEditMode: () => void;
  isLoginOpen: boolean;
  setIsLoginOpen: (open: boolean) => void;
  isMessagesOpen: boolean;
  setIsMessagesOpen: (open: boolean) => void;
  isQuickAddOpen: boolean;
  setIsQuickAddOpen: (open: boolean) => void;
  unreadMessageCount: number;
  activeResume: ResumeItem | null;

  // Auth
  signInOwner: (email: string, password: string) => Promise<void>;
  enableLocalPreviewOwner: () => void;
  signOutOwner: () => Promise<void>;
  refreshData: () => Promise<void>;
  refreshMessages: () => Promise<void>;

  // Profile
  updateProfile: (patch: Partial<Profile>) => Promise<void>;

  // Skill Categories
  addSkillCategory: (input: Omit<SkillCategory, "id" | "sort_order">) => Promise<SkillCategory>;
  updateSkillCategory: (id: string, patch: Partial<SkillCategory>) => Promise<void>;
  deleteSkillCategory: (id: string) => Promise<void>;

  // Skills
  addSkill: (input: Omit<Skill, "id" | "sort_order">) => Promise<Skill>;
  addSkillsBulk: (inputs: Array<Omit<Skill, "id" | "sort_order">>) => Promise<Skill[]>;
  updateSkill: (id: string, patch: Partial<Skill>) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  reorderSkillsInCategory: (categoryId: string, orderedIds: string[]) => Promise<void>;

  // Custom Sections (add ANY flexible section!)
  addCustomSection: (
    input: Omit<CustomSection, "id" | "sort_order" | "items"> & { items?: CustomSectionItem[] }
  ) => Promise<CustomSection>;
  updateCustomSection: (id: string, patch: Partial<CustomSection>) => Promise<void>;
  deleteCustomSection: (id: string) => Promise<void>;
  addCustomSectionItem: (
    sectionId: string,
    item: Omit<CustomSectionItem, "id">
  ) => Promise<CustomSectionItem>;
  updateCustomSectionItem: (
    sectionId: string,
    itemId: string,
    patch: Partial<CustomSectionItem>
  ) => Promise<void>;
  deleteCustomSectionItem: (sectionId: string, itemId: string) => Promise<void>;

  // Projects
  addProject: (input: Omit<Project, "id" | "sort_order">) => Promise<Project>;
  updateProject: (id: string, patch: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  // Learning Journey
  addMilestone: (input: Omit<LearningMilestone, "id" | "sort_order">) => Promise<LearningMilestone>;
  updateMilestone: (id: string, patch: Partial<LearningMilestone>) => Promise<void>;
  deleteMilestone: (id: string) => Promise<void>;
  reorderMilestones: (orderedIds: string[]) => Promise<void>;

  // Education
  addEducation: (input: Omit<Education, "id" | "sort_order">) => Promise<Education>;
  updateEducation: (id: string, patch: Partial<Education>) => Promise<void>;
  deleteEducation: (id: string) => Promise<void>;

  // Certifications
  addCertificate: (input: Omit<Certification, "id" | "sort_order">) => Promise<Certification>;
  updateCertificate: (id: string, patch: Partial<Certification>) => Promise<void>;
  deleteCertificate: (id: string) => Promise<void>;

  // Resumes
  saveResume: (input: Omit<ResumeItem, "id" | "is_active" | "uploaded_at">) => Promise<ResumeItem>;
  deleteResume: (id: string) => Promise<void>;

  // Social Links
  addSocialLink: (input: Omit<SocialLink, "id" | "sort_order">) => Promise<SocialLink>;
  updateSocialLink: (id: string, patch: Partial<SocialLink>) => Promise<void>;
  deleteSocialLink: (id: string) => Promise<void>;

  // Contact Messages
  submitContactMessage: (input: {
    full_name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  markMessageRead: (id: string, isRead: boolean) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const authMode: "supabase" | "local" = isSupabaseConfigured ? "supabase" : "local";

  const [data, setData] = useState<PortfolioDataSnapshot>(() =>
    isSupabaseConfigured ? INITIAL_PORTFOLIO_DATA : loadLocalSnapshot()
  );
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [dataError, setDataError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isOwner, setIsOwner] = useState<boolean>(() => {
    if (isSupabaseConfigured) return false;
    return window.localStorage.getItem(LOCAL_AUTH_KEY) === "true";
  });
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isLoginOpen, setIsLoginOpen] = useState<boolean>(false);
  const [isMessagesOpen, setIsMessagesOpen] = useState<boolean>(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState<boolean>(false);

  const commitLocal = useCallback((updater: (prev: PortfolioDataSnapshot) => PortfolioDataSnapshot) => {
    setData((prev) => {
      const next = updater(prev);
      saveLocalSnapshot(next);
      return next;
    });
  }, []);

  const fetchSupabaseData = useCallback(async (activeUser: User | null, silent = false) => {
    if (!supabase) return;
    if (!silent) setIsLoading(true);
    setDataError(null);
    try {
      const [
        profileRes,
        categoriesRes,
        skillsRes,
        projectsRes,
        journeyRes,
        educationRes,
        certsRes,
        resumesRes,
        socialsRes,
        customSectionsRes,
      ] = await Promise.all([
        supabase.from("profiles").select("*").limit(1).maybeSingle(),
        supabase.from("skill_categories").select("*").order("sort_order", { ascending: true }),
        supabase.from("skills").select("*").order("sort_order", { ascending: true }),
        supabase.from("projects").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
        supabase.from("learning_journey").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
        supabase.from("education").select("*").order("sort_order", { ascending: true }),
        supabase.from("certifications").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
        supabase.from("resumes").select("*").order("uploaded_at", { ascending: false }),
        supabase.from("social_links").select("*").order("sort_order", { ascending: true }),
        supabase.from("custom_sections").select("*").order("sort_order", { ascending: true }),
      ]);

      const firstError =
        profileRes.error ||
        categoriesRes.error ||
        skillsRes.error ||
        projectsRes.error ||
        journeyRes.error ||
        educationRes.error ||
        certsRes.error ||
        resumesRes.error ||
        socialsRes.error;

      if (firstError) {
        throw new Error(firstError.message);
      }

      const loadedProfile: Profile = profileRes.data
        ? { ...INITIAL_PORTFOLIO_DATA.profile, ...(profileRes.data as Profile) }
        : INITIAL_PORTFOLIO_DATA.profile;

      const ownerCheck = Boolean(
        activeUser && loadedProfile.user_id && loadedProfile.user_id === activeUser.id && loadedProfile.is_owner
      );

      let messages: ContactMessage[] = [];
      if (ownerCheck) {
        const msgRes = await supabase
          .from("contact_messages")
          .select("*")
          .order("created_at", { ascending: false });
        if (!msgRes.error && msgRes.data) {
          messages = msgRes.data as ContactMessage[];
        }
      }

      setIsOwner(ownerCheck);
      if (!ownerCheck) setIsEditMode(false);

      setData({
        profile: loadedProfile,
        skillCategories: (categoriesRes.data as SkillCategory[]) ?? [],
        skills: (skillsRes.data as Skill[]) ?? [],
        projects: (projectsRes.data as Project[]) ?? [],
        learningJourney: (journeyRes.data as LearningMilestone[]) ?? [],
        education: (educationRes.data as Education[]) ?? [],
        certifications: (certsRes.data as Certification[]) ?? [],
        resumes: (resumesRes.data as ResumeItem[]) ?? [],
        socialLinks: (socialsRes.data as SocialLink[]) ?? [],
        contactMessages: messages,
        customSections: !customSectionsRes.error && customSectionsRes.data
          ? (customSectionsRes.data as CustomSection[]).map((s) => ({
              ...s,
              items: Array.isArray(s.items) ? s.items : [],
            }))
          : [],
      });
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : "Unable to load portfolio data from Supabase."
      );
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  // Initial load + auth listener for Supabase
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let mounted = true;
    supabase.auth.getSession().then(({ data: sessionData }) => {
      if (!mounted) return;
      const currentUser = sessionData.session?.user ?? null;
      setUser(currentUser);
      fetchSupabaseData(currentUser);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      fetchSupabaseData(currentUser);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [fetchSupabaseData]);

  // Live cross-device sync: refresh automatically when another device updates Supabase
  // or when the user returns to this browser tab.
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const client = supabase;
    const syncTables = [
      "profiles",
      "skill_categories",
      "skills",
      "projects",
      "learning_journey",
      "education",
      "certifications",
      "resumes",
      "social_links",
      "custom_sections",
    ];

    let syncTimer: number | undefined;
    const scheduleSilentSync = () => {
      window.clearTimeout(syncTimer);
      syncTimer = window.setTimeout(() => {
        fetchSupabaseData(user, true);
      }, 250);
    };

    const channel = client.channel("portfolio-live-sync");
    for (const table of syncTables) {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        scheduleSilentSync
      );
    }
    channel.subscribe();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchSupabaseData(user, true);
      }
    };
    const onFocus = () => fetchSupabaseData(user, true);

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", onFocus);

    return () => {
      window.clearTimeout(syncTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", onFocus);
      client.removeChannel(channel);
    };
  }, [fetchSupabaseData, user]);

  // Open login modal automatically if URL path is /login or hash is #/login
  useEffect(() => {
    const checkLoginRoute = () => {
      if (window.location.pathname === "/login" || window.location.hash === "#/login") {
        setIsLoginOpen(true);
      }
    };
    checkLoginRoute();
    window.addEventListener("hashchange", checkLoginRoute);
    return () => window.removeEventListener("hashchange", checkLoginRoute);
  }, []);

  const refreshData = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await fetchSupabaseData(user);
    } else {
      setData(loadLocalSnapshot());
    }
  }, [fetchSupabaseData, user]);

  const refreshMessages = useCallback(async () => {
    if (isSupabaseConfigured && supabase && isOwner) {
      const { data: rows, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      setData((prev) => ({ ...prev, contactMessages: (rows as ContactMessage[]) ?? [] }));
    }
  }, [isOwner]);

  const signInOwner = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error("Supabase is not configured. Use Local Preview Mode or connect .env first.");
      }
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error || !authData.user) {
        throw new Error(error?.message || "Invalid email or password.");
      }

      // Verify this authenticated user is strictly the designated portfolio owner
      const { data: profileRow, error: profileError } = await supabase
        .from("profiles")
        .select("user_id, is_owner")
        .eq("user_id", authData.user.id)
        .eq("is_owner", true)
        .limit(1)
        .maybeSingle();

      if (profileError) {
        await supabase.auth.signOut();
        throw new Error(profileError.message);
      }

      const verifiedOwner = Boolean(profileRow);

      if (!verifiedOwner) {
        await supabase.auth.signOut();
        throw new Error(
          "This account is not authorized as the portfolio owner. Assign user_id and is_owner = true in Supabase."
        );
      }

      setUser(authData.user);
      setIsOwner(true);
      setIsEditMode(true);
      await fetchSupabaseData(authData.user);
    },
    [data.profile.id, fetchSupabaseData]
  );

  const enableLocalPreviewOwner = useCallback(() => {
    if (isSupabaseConfigured) return;
    window.localStorage.setItem(LOCAL_AUTH_KEY, "true");
    setIsOwner(true);
    setIsEditMode(true);
  }, []);

  const signOutOwner = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      setUser(null);
    } else {
      window.localStorage.removeItem(LOCAL_AUTH_KEY);
    }
    setIsOwner(false);
    setIsEditMode(false);
    setIsMessagesOpen(false);
    setData((prev) => ({ ...prev, contactMessages: [] }));
  }, []);

  const toggleEditMode = useCallback(() => {
    if (!isOwner) return;
    setIsEditMode((prev) => !prev);
  }, [isOwner]);

  const ensureOwner = () => {
    if (!isOwner) {
      throw new Error("Owner authentication is required to make changes.");
    }
  };

  // --- PROFILE ---
  const updateProfile = async (patch: Partial<Profile>) => {
    ensureOwner();
    const safePatch = { ...patch };
    delete safePatch.user_id;
    delete safePatch.is_owner;
    delete safePatch.id;

    if (isSupabaseConfigured && supabase) {
      const { data: updated, error } = await supabase
        .from("profiles")
        .update(safePatch)
        .eq("id", data.profile.id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      setData((prev) => ({ ...prev, profile: { ...prev.profile, ...(updated as Profile) } }));
      return;
    }

    commitLocal((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...safePatch, updated_at: new Date().toISOString() },
    }));
  };

  // --- SKILL CATEGORIES ---
  const addSkillCategory = async (
    input: Omit<SkillCategory, "id" | "sort_order">
  ): Promise<SkillCategory> => {
    ensureOwner();
    const nextOrder = data.skillCategories.length;
    if (isSupabaseConfigured && supabase) {
      const { data: created, error } = await supabase
        .from("skill_categories")
        .insert({ ...input, sort_order: nextOrder })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const row = created as SkillCategory;
      setData((prev) => ({ ...prev, skillCategories: [...prev.skillCategories, row] }));
      return row;
    }

    const row: SkillCategory = {
      ...input,
      id: generateId(),
      sort_order: nextOrder,
      created_at: new Date().toISOString(),
    };
    commitLocal((prev) => ({ ...prev, skillCategories: [...prev.skillCategories, row] }));
    return row;
  };

  const updateSkillCategory = async (id: string, patch: Partial<SkillCategory>) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { data: updated, error } = await supabase
        .from("skill_categories")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        skillCategories: prev.skillCategories.map((c) => (c.id === id ? (updated as SkillCategory) : c)),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      skillCategories: prev.skillCategories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const deleteSkillCategory = async (id: string) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("skill_categories").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        skillCategories: prev.skillCategories.filter((c) => c.id !== id),
        skills: prev.skills.filter((s) => s.category_id !== id),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      skillCategories: prev.skillCategories.filter((c) => c.id !== id),
      skills: prev.skills.filter((s) => s.category_id !== id),
    }));
  };

  // --- SKILLS ---
  const addSkill = async (input: Omit<Skill, "id" | "sort_order">): Promise<Skill> => {
    ensureOwner();
    const siblingCount = data.skills.filter((s) => s.category_id === input.category_id).length;
    if (isSupabaseConfigured && supabase) {
      const { data: created, error } = await supabase
        .from("skills")
        .insert({ ...input, sort_order: siblingCount })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const row = created as Skill;
      setData((prev) => ({ ...prev, skills: [...prev.skills, row] }));
      return row;
    }
    const row: Skill = {
      ...input,
      id: generateId(),
      sort_order: siblingCount,
      created_at: new Date().toISOString(),
    };
    commitLocal((prev) => ({ ...prev, skills: [...prev.skills, row] }));
    return row;
  };

  const addSkillsBulk = async (
    inputs: Array<Omit<Skill, "id" | "sort_order">>
  ): Promise<Skill[]> => {
    ensureOwner();
    if (inputs.length === 0) return [];
    const baseByCat = new Map<string, number>();
    const payloads = inputs.map((input) => {
      const base =
        baseByCat.get(input.category_id) ??
        data.skills.filter((s) => s.category_id === input.category_id).length;
      baseByCat.set(input.category_id, base + 1);
      return { ...input, sort_order: base };
    });

    if (isSupabaseConfigured && supabase) {
      const { data: created, error } = await supabase
        .from("skills")
        .insert(payloads)
        .select("*");
      if (error) throw new Error(error.message);
      const rows = (created as Skill[]) ?? [];
      setData((prev) => ({ ...prev, skills: [...prev.skills, ...rows] }));
      return rows;
    }

    const now = new Date().toISOString();
    const rows: Skill[] = payloads.map((p) => ({
      ...p,
      id: generateId(),
      created_at: now,
    }));
    commitLocal((prev) => ({ ...prev, skills: [...prev.skills, ...rows] }));
    return rows;
  };

  // --- CUSTOM SECTIONS ---
  const addCustomSection = async (
    input: Omit<CustomSection, "id" | "sort_order" | "items"> & { items?: CustomSectionItem[] }
  ): Promise<CustomSection> => {
    ensureOwner();
    const nextOrder = data.customSections.length;
    const payload = { ...input, items: input.items ?? [], sort_order: nextOrder };
    if (isSupabaseConfigured && supabase) {
      const { data: created, error } = await supabase
        .from("custom_sections")
        .insert(payload)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const row = { ...(created as CustomSection), items: Array.isArray((created as CustomSection).items) ? (created as CustomSection).items : [] };
      setData((prev) => ({ ...prev, customSections: [...prev.customSections, row] }));
      return row;
    }
    const row: CustomSection = {
      ...payload,
      id: generateId(),
      created_at: new Date().toISOString(),
    };
    commitLocal((prev) => ({ ...prev, customSections: [...prev.customSections, row] }));
    return row;
  };

  const updateCustomSection = async (id: string, patch: Partial<CustomSection>) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { data: updated, error } = await supabase
        .from("custom_sections")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const row = { ...(updated as CustomSection), items: Array.isArray((updated as CustomSection).items) ? (updated as CustomSection).items : [] };
      setData((prev) => ({
        ...prev,
        customSections: prev.customSections.map((s) => (s.id === id ? row : s)),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      customSections: prev.customSections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteCustomSection = async (id: string) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("custom_sections").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        customSections: prev.customSections.filter((s) => s.id !== id),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((s) => s.id !== id),
    }));
  };

  const addCustomSectionItem = async (
    sectionId: string,
    item: Omit<CustomSectionItem, "id">
  ): Promise<CustomSectionItem> => {
    ensureOwner();
    const section = data.customSections.find((s) => s.id === sectionId);
    if (!section) throw new Error("Section not found.");
    const newItem: CustomSectionItem = { ...item, id: generateId() };
    const nextItems = [...(section.items ?? []), newItem];
    await updateCustomSection(sectionId, { items: nextItems });
    return newItem;
  };

  const updateCustomSectionItem = async (
    sectionId: string,
    itemId: string,
    patch: Partial<CustomSectionItem>
  ) => {
    ensureOwner();
    const section = data.customSections.find((s) => s.id === sectionId);
    if (!section) throw new Error("Section not found.");
    const nextItems = (section.items ?? []).map((it) =>
      it.id === itemId ? { ...it, ...patch } : it
    );
    await updateCustomSection(sectionId, { items: nextItems });
  };

  const deleteCustomSectionItem = async (sectionId: string, itemId: string) => {
    ensureOwner();
    const section = data.customSections.find((s) => s.id === sectionId);
    if (!section) throw new Error("Section not found.");
    const nextItems = (section.items ?? []).filter((it) => it.id !== itemId);
    await updateCustomSection(sectionId, { items: nextItems });
  };

  const updateSkill = async (id: string, patch: Partial<Skill>) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { data: updated, error } = await supabase
        .from("skills")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        skills: prev.skills.map((s) => (s.id === id ? (updated as Skill) : s)),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteSkill = async (id: string) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("skills").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({ ...prev, skills: prev.skills.filter((s) => s.id !== id) }));
      return;
    }
    commitLocal((prev) => ({ ...prev, skills: prev.skills.filter((s) => s.id !== id) }));
  };

  const reorderSkillsInCategory = async (categoryId: string, orderedIds: string[]) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      await Promise.all(
        orderedIds.map((skillId, idx) =>
          supabase!.from("skills").update({ sort_order: idx, category_id: categoryId }).eq("id", skillId)
        )
      );
      setData((prev) => ({
        ...prev,
        skills: prev.skills
          .map((s) => {
            const idx = orderedIds.indexOf(s.id);
            return idx >= 0 ? { ...s, sort_order: idx, category_id: categoryId } : s;
          })
          .sort((a, b) => a.sort_order - b.sort_order),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      skills: prev.skills
        .map((s) => {
          const idx = orderedIds.indexOf(s.id);
          return idx >= 0 ? { ...s, sort_order: idx, category_id: categoryId } : s;
        })
        .sort((a, b) => a.sort_order - b.sort_order),
    }));
  };

  // --- PROJECTS ---
  const addProject = async (input: Omit<Project, "id" | "sort_order">): Promise<Project> => {
    ensureOwner();
    const nextOrder = data.projects.length;
    if (isSupabaseConfigured && supabase) {
      const { data: created, error } = await supabase
        .from("projects")
        .insert({ ...input, sort_order: nextOrder })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const row = created as Project;
      setData((prev) => ({ ...prev, projects: [row, ...prev.projects] }));
      return row;
    }
    const row: Project = {
      ...input,
      id: generateId(),
      sort_order: nextOrder,
      created_at: new Date().toISOString(),
    };
    commitLocal((prev) => ({ ...prev, projects: [row, ...prev.projects] }));
    return row;
  };

  const updateProject = async (id: string, patch: Partial<Project>) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { data: updated, error } = await supabase
        .from("projects")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? (updated as Project) : p)),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteProject = async (id: string) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== id) }));
      return;
    }
    commitLocal((prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== id) }));
  };

  // --- LEARNING JOURNEY ---
  const addMilestone = async (
    input: Omit<LearningMilestone, "id" | "sort_order">
  ): Promise<LearningMilestone> => {
    ensureOwner();
    const nextOrder = data.learningJourney.length;
    if (isSupabaseConfigured && supabase) {
      const { data: created, error } = await supabase
        .from("learning_journey")
        .insert({ ...input, sort_order: nextOrder })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const row = created as LearningMilestone;
      setData((prev) => ({ ...prev, learningJourney: [...prev.learningJourney, row] }));
      return row;
    }
    const row: LearningMilestone = {
      ...input,
      id: generateId(),
      sort_order: nextOrder,
      created_at: new Date().toISOString(),
    };
    commitLocal((prev) => ({ ...prev, learningJourney: [...prev.learningJourney, row] }));
    return row;
  };

  const updateMilestone = async (id: string, patch: Partial<LearningMilestone>) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { data: updated, error } = await supabase
        .from("learning_journey")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        learningJourney: prev.learningJourney.map((m) =>
          m.id === id ? (updated as LearningMilestone) : m
        ),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      learningJourney: prev.learningJourney.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const deleteMilestone = async (id: string) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("learning_journey").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        learningJourney: prev.learningJourney.filter((m) => m.id !== id),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      learningJourney: prev.learningJourney.filter((m) => m.id !== id),
    }));
  };

  const reorderMilestones = async (orderedIds: string[]) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      await Promise.all(
        orderedIds.map((id, idx) =>
          supabase!.from("learning_journey").update({ sort_order: idx }).eq("id", id)
        )
      );
      setData((prev) => ({
        ...prev,
        learningJourney: prev.learningJourney
          .map((m) => {
            const idx = orderedIds.indexOf(m.id);
            return idx >= 0 ? { ...m, sort_order: idx } : m;
          })
          .sort((a, b) => a.sort_order - b.sort_order),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      learningJourney: prev.learningJourney
        .map((m) => {
          const idx = orderedIds.indexOf(m.id);
          return idx >= 0 ? { ...m, sort_order: idx } : m;
        })
        .sort((a, b) => a.sort_order - b.sort_order),
    }));
  };

  // --- EDUCATION ---
  const addEducation = async (input: Omit<Education, "id" | "sort_order">): Promise<Education> => {
    ensureOwner();
    const nextOrder = data.education.length;
    if (isSupabaseConfigured && supabase) {
      const { data: created, error } = await supabase
        .from("education")
        .insert({ ...input, sort_order: nextOrder })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const row = created as Education;
      setData((prev) => ({ ...prev, education: [...prev.education, row] }));
      return row;
    }
    const row: Education = {
      ...input,
      id: generateId(),
      sort_order: nextOrder,
      created_at: new Date().toISOString(),
    };
    commitLocal((prev) => ({ ...prev, education: [...prev.education, row] }));
    return row;
  };

  const updateEducation = async (id: string, patch: Partial<Education>) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { data: updated, error } = await supabase
        .from("education")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        education: prev.education.map((e) => (e.id === id ? (updated as Education) : e)),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      education: prev.education.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  };

  const deleteEducation = async (id: string) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("education").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({ ...prev, education: prev.education.filter((e) => e.id !== id) }));
      return;
    }
    commitLocal((prev) => ({ ...prev, education: prev.education.filter((e) => e.id !== id) }));
  };

  // --- CERTIFICATIONS ---
  const addCertificate = async (
    input: Omit<Certification, "id" | "sort_order">
  ): Promise<Certification> => {
    ensureOwner();
    const nextOrder = data.certifications.length;
    if (isSupabaseConfigured && supabase) {
      const { data: created, error } = await supabase
        .from("certifications")
        .insert({ ...input, sort_order: nextOrder })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const row = created as Certification;
      setData((prev) => ({ ...prev, certifications: [row, ...prev.certifications] }));
      return row;
    }
    const row: Certification = {
      ...input,
      id: generateId(),
      sort_order: nextOrder,
      created_at: new Date().toISOString(),
    };
    commitLocal((prev) => ({ ...prev, certifications: [row, ...prev.certifications] }));
    return row;
  };

  const updateCertificate = async (id: string, patch: Partial<Certification>) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { data: updated, error } = await supabase
        .from("certifications")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        certifications: prev.certifications.map((c) =>
          c.id === id ? (updated as Certification) : c
        ),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      certifications: prev.certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const deleteCertificate = async (id: string) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("certifications").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        certifications: prev.certifications.filter((c) => c.id !== id),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c.id !== id),
    }));
  };

  // --- RESUMES ---
  const saveResume = async (
    input: Omit<ResumeItem, "id" | "is_active" | "uploaded_at">
  ): Promise<ResumeItem> => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      // Deactivate previous active resumes
      await supabase.from("resumes").update({ is_active: false }).eq("is_active", true);
      const { data: created, error } = await supabase
        .from("resumes")
        .insert({ ...input, is_active: true })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const row = created as ResumeItem;
      setData((prev) => ({
        ...prev,
        resumes: [row, ...prev.resumes.map((r) => ({ ...r, is_active: false }))],
      }));
      return row;
    }
    const row: ResumeItem = {
      ...input,
      id: generateId(),
      is_active: true,
      uploaded_at: new Date().toISOString(),
    };
    commitLocal((prev) => ({
      ...prev,
      resumes: [row, ...prev.resumes.map((r) => ({ ...r, is_active: false }))],
    }));
    return row;
  };

  const deleteResume = async (id: string) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("resumes").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({ ...prev, resumes: prev.resumes.filter((r) => r.id !== id) }));
      return;
    }
    commitLocal((prev) => ({ ...prev, resumes: prev.resumes.filter((r) => r.id !== id) }));
  };

  // --- SOCIAL LINKS ---
  const addSocialLink = async (
    input: Omit<SocialLink, "id" | "sort_order">
  ): Promise<SocialLink> => {
    ensureOwner();
    const nextOrder = data.socialLinks.length;
    if (isSupabaseConfigured && supabase) {
      const { data: created, error } = await supabase
        .from("social_links")
        .insert({ ...input, sort_order: nextOrder })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const row = created as SocialLink;
      setData((prev) => ({ ...prev, socialLinks: [...prev.socialLinks, row] }));
      return row;
    }
    const row: SocialLink = {
      ...input,
      id: generateId(),
      sort_order: nextOrder,
      created_at: new Date().toISOString(),
    };
    commitLocal((prev) => ({ ...prev, socialLinks: [...prev.socialLinks, row] }));
    return row;
  };

  const updateSocialLink = async (id: string, patch: Partial<SocialLink>) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { data: updated, error } = await supabase
        .from("social_links")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        socialLinks: prev.socialLinks.map((l) => (l.id === id ? (updated as SocialLink) : l)),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  };

  const deleteSocialLink = async (id: string) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("social_links").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({ ...prev, socialLinks: prev.socialLinks.filter((l) => l.id !== id) }));
      return;
    }
    commitLocal((prev) => ({ ...prev, socialLinks: prev.socialLinks.filter((l) => l.id !== id) }));
  };

  // --- CONTACT MESSAGES ---
  const submitContactMessage = async (input: {
    full_name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    const clean = {
      full_name: input.full_name.trim(),
      email: input.email.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("contact_messages").insert(clean);
      if (error) throw new Error(error.message);
      if (isOwner) {
        await refreshMessages();
      }
      return;
    }

    const row: ContactMessage = {
      id: generateId(),
      ...clean,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    commitLocal((prev) => ({ ...prev, contactMessages: [row, ...prev.contactMessages] }));
  };

  const markMessageRead = async (id: string, isRead: boolean) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("contact_messages")
        .update({ is_read: isRead })
        .eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        contactMessages: prev.contactMessages.map((m) =>
          m.id === id ? { ...m, is_read: isRead } : m
        ),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      contactMessages: prev.contactMessages.map((m) =>
        m.id === id ? { ...m, is_read: isRead } : m
      ),
    }));
  };

  const deleteMessage = async (id: string) => {
    ensureOwner();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("contact_messages").delete().eq("id", id);
      if (error) throw new Error(error.message);
      setData((prev) => ({
        ...prev,
        contactMessages: prev.contactMessages.filter((m) => m.id !== id),
      }));
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      contactMessages: prev.contactMessages.filter((m) => m.id !== id),
    }));
  };

  const activeResume =
    data.resumes.find((r) => r.is_active) ?? data.resumes[0] ?? null;

  const unreadMessageCount = isOwner
    ? data.contactMessages.filter((m) => !m.is_read).length
    : 0;

  return (
    <PortfolioContext.Provider
      value={{
        data,
        isLoading,
        dataError,
        authMode,
        user,
        isOwner,
        isEditMode,
        setIsEditMode,
        toggleEditMode,
        isLoginOpen,
        setIsLoginOpen,
        isMessagesOpen,
        setIsMessagesOpen,
        isQuickAddOpen,
        setIsQuickAddOpen,
        unreadMessageCount,
        activeResume,
        signInOwner,
        enableLocalPreviewOwner,
        signOutOwner,
        refreshData,
        refreshMessages,
        updateProfile,
        addSkillCategory,
        updateSkillCategory,
        deleteSkillCategory,
        addSkill,
        addSkillsBulk,
        updateSkill,
        deleteSkill,
        reorderSkillsInCategory,
        addCustomSection,
        updateCustomSection,
        deleteCustomSection,
        addCustomSectionItem,
        updateCustomSectionItem,
        deleteCustomSectionItem,
        addProject,
        updateProject,
        deleteProject,
        addMilestone,
        updateMilestone,
        deleteMilestone,
        reorderMilestones,
        addEducation,
        updateEducation,
        deleteEducation,
        addCertificate,
        updateCertificate,
        deleteCertificate,
        saveResume,
        deleteResume,
        addSocialLink,
        updateSocialLink,
        deleteSocialLink,
        submitContactMessage,
        markMessageRead,
        deleteMessage,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used within PortfolioProvider");
  return ctx;
}
