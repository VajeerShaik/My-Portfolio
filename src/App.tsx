import { useState } from "react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/context/ToastContext";
import { PortfolioProvider, usePortfolio } from "@/context/PortfolioContext";
import { ParticleBackground } from "@/components/layout/ParticleBackground";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { OwnerToolbar } from "@/components/layout/OwnerToolbar";
import { BackToTop } from "@/components/layout/BackToTop";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { JourneySection } from "@/components/sections/JourneySection";
import { EducationSection } from "@/components/sections/EducationSection";
import { CertificationsSection } from "@/components/sections/CertificationsSection";
import { ResumeSection } from "@/components/sections/ResumeSection";
import { SocialSection } from "@/components/sections/SocialSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { CustomSectionsRenderer } from "@/components/sections/CustomSectionsRenderer";
import { LoginModal } from "@/components/modals/LoginModal";
import { MessagesModal } from "@/components/modals/MessagesModal";
import { ProfileEditModal } from "@/components/modals/ProfileEditModal";
import { SkillModal } from "@/components/modals/SkillModal";
import { CategoryModal } from "@/components/modals/CategoryModal";
import { ProjectModal } from "@/components/modals/ProjectModal";
import { JourneyModal } from "@/components/modals/JourneyModal";
import { EducationModal } from "@/components/modals/EducationModal";
import { CertificateModal } from "@/components/modals/CertificateModal";
import { CertificateViewerModal } from "@/components/modals/CertificateViewerModal";
import { ResumeModal } from "@/components/modals/ResumeModal";
import { SocialLinkModal } from "@/components/modals/SocialLinkModal";
import { QuickAddModal, type QuickAddAction } from "@/components/modals/QuickAddModal";
import { CustomSectionModal } from "@/components/modals/CustomSectionModal";
import { CustomItemModal } from "@/components/modals/CustomItemModal";
import { Button } from "@/components/ui/button";
import type {
  Certification,
  CustomSection,
  CustomSectionItem,
  Education,
  LearningMilestone,
  Project,
  Skill,
  SkillCategory,
  SocialLink,
} from "@/types/portfolio";

function PortfolioShell() {
  const { isLoading, dataError, refreshData } = usePortfolio();

  // Modal states
  const [profileOpen, setProfileOpen] = useState(false);

  const [skillOpen, setSkillOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [defaultSkillCatId, setDefaultSkillCatId] = useState<string | undefined>(undefined);

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<SkillCategory | null>(null);

  const [projectOpen, setProjectOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [journeyOpen, setJourneyOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<LearningMilestone | null>(null);

  const [educationOpen, setEducationOpen] = useState(false);
  const [editingEducation, setEditingEducation] = useState<Education | null>(null);

  const [certOpen, setCertOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<Certification | null>(null);
  const [viewingCert, setViewingCert] = useState<Certification | null>(null);

  const [resumeOpen, setResumeOpen] = useState(false);

  const [socialOpen, setSocialOpen] = useState(false);
  const [editingSocial, setEditingSocial] = useState<SocialLink | null>(null);

  const [customSectionOpen, setCustomSectionOpen] = useState(false);
  const [editingCustomSection, setEditingCustomSection] = useState<CustomSection | null>(null);
  const [customItemOpen, setCustomItemOpen] = useState(false);
  const [activeCustomSection, setActiveCustomSection] = useState<CustomSection | null>(null);
  const [editingCustomItem, setEditingCustomItem] = useState<CustomSectionItem | null>(null);

  const handleQuickAdd = (action: QuickAddAction) => {
    switch (action) {
      case "skill":
        setEditingSkill(null);
        setDefaultSkillCatId(undefined);
        setSkillOpen(true);
        break;
      case "certificate":
        setEditingCert(null);
        setCertOpen(true);
        break;
      case "project":
        setEditingProject(null);
        setProjectOpen(true);
        break;
      case "journey":
        setEditingMilestone(null);
        setJourneyOpen(true);
        break;
      case "education":
        setEditingEducation(null);
        setEducationOpen(true);
        break;
      case "resume":
        setResumeOpen(true);
        break;
      case "social":
        setEditingSocial(null);
        setSocialOpen(true);
        break;
      case "custom_section":
        setEditingCustomSection(null);
        setCustomSectionOpen(true);
        break;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#080D1A] text-white gap-4">
        <div className="relative h-14 w-14 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-cyan/25" />
          <Loader2 className="h-10 w-10 text-cyan animate-spin" />
        </div>
        <div className="text-center">
          <p className="font-display font-semibold text-base tracking-tight">
            Shaik Vajeer Babu
          </p>
          <p className="text-xs font-mono text-sky-300/80 mt-1">
            Loading portfolio data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex flex-col">
      <ParticleBackground />
      <Navbar />

      {dataError && (
        <div className="fixed top-[80px] left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-2rem)] max-w-2xl">
          <div className="rounded-xl border border-amber-500/40 bg-amber-950/90 text-amber-100 backdrop-blur-xl px-4 py-3 flex items-center justify-between gap-3 text-xs shadow-xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
              <span className="truncate">
                Supabase connection warning: {dataError}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refreshData}
              className="border-amber-400/40 text-amber-100 hover:bg-amber-500/20 shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </div>
      )}

      <main className="flex-1">
        <HeroSection onEditProfile={() => setProfileOpen(true)} />

        <AboutSection onEditFullProfile={() => setProfileOpen(true)} />

        <SkillsSection
          onAddSkill={(catId) => {
            setEditingSkill(null);
            setDefaultSkillCatId(catId);
            setSkillOpen(true);
          }}
          onEditSkill={(skill) => {
            setEditingSkill(skill);
            setDefaultSkillCatId(skill.category_id);
            setSkillOpen(true);
          }}
          onAddCategory={() => {
            setEditingCategory(null);
            setCategoryOpen(true);
          }}
          onEditCategory={(cat) => {
            setEditingCategory(cat);
            setCategoryOpen(true);
          }}
        />

        <ProjectsSection
          onAddProject={() => {
            setEditingProject(null);
            setProjectOpen(true);
          }}
          onEditProject={(project) => {
            setEditingProject(project);
            setProjectOpen(true);
          }}
        />

        <JourneySection
          onAddMilestone={() => {
            setEditingMilestone(null);
            setJourneyOpen(true);
          }}
          onEditMilestone={(milestone) => {
            setEditingMilestone(milestone);
            setJourneyOpen(true);
          }}
        />

        <EducationSection
          onAddEducation={() => {
            setEditingEducation(null);
            setEducationOpen(true);
          }}
          onEditEducation={(edu) => {
            setEditingEducation(edu);
            setEducationOpen(true);
          }}
        />

        <CertificationsSection
          onAddCertificate={() => {
            setEditingCert(null);
            setCertOpen(true);
          }}
          onEditCertificate={(cert) => {
            setEditingCert(cert);
            setCertOpen(true);
          }}
          onViewCertificate={(cert) => setViewingCert(cert)}
        />

        <ResumeSection onManageResume={() => setResumeOpen(true)} />

        <CustomSectionsRenderer
          onCreateSection={() => {
            setEditingCustomSection(null);
            setCustomSectionOpen(true);
          }}
          onEditSection={(sec) => {
            setEditingCustomSection(sec);
            setCustomSectionOpen(true);
          }}
          onAddItem={(sec) => {
            setActiveCustomSection(sec);
            setEditingCustomItem(null);
            setCustomItemOpen(true);
          }}
          onEditItem={(sec, item) => {
            setActiveCustomSection(sec);
            setEditingCustomItem(item);
            setCustomItemOpen(true);
          }}
        />

        <SocialSection
          onAddSocial={() => {
            setEditingSocial(null);
            setSocialOpen(true);
          }}
          onEditSocial={(link) => {
            setEditingSocial(link);
            setSocialOpen(true);
          }}
        />

        <ContactSection onEditContactInfo={() => setProfileOpen(true)} />
      </main>

      <Footer />
      <OwnerToolbar />
      <BackToTop />

      {/* Owner & Management Modals */}
      <LoginModal />
      <MessagesModal />
      <ProfileEditModal open={profileOpen} onOpenChange={setProfileOpen} />
      <SkillModal
        open={skillOpen}
        onOpenChange={setSkillOpen}
        editingSkill={editingSkill}
        defaultCategoryId={defaultSkillCatId}
      />
      <CategoryModal
        open={categoryOpen}
        onOpenChange={setCategoryOpen}
        editingCategory={editingCategory}
      />
      <ProjectModal
        open={projectOpen}
        onOpenChange={setProjectOpen}
        editingProject={editingProject}
      />
      <JourneyModal
        open={journeyOpen}
        onOpenChange={setJourneyOpen}
        editingMilestone={editingMilestone}
      />
      <EducationModal
        open={educationOpen}
        onOpenChange={setEducationOpen}
        editingEducation={editingEducation}
      />
      <CertificateModal
        open={certOpen}
        onOpenChange={setCertOpen}
        editingCert={editingCert}
      />
      <CertificateViewerModal
        certificate={viewingCert}
        onClose={() => setViewingCert(null)}
      />
      <ResumeModal open={resumeOpen} onOpenChange={setResumeOpen} />
      <SocialLinkModal
        open={socialOpen}
        onOpenChange={setSocialOpen}
        editingLink={editingSocial}
      />
      <QuickAddModal onSelect={handleQuickAdd} />
      <CustomSectionModal
        open={customSectionOpen}
        onOpenChange={setCustomSectionOpen}
        editingSection={editingCustomSection}
      />
      <CustomItemModal
        open={customItemOpen}
        onOpenChange={setCustomItemOpen}
        section={activeCustomSection}
        editingItem={editingCustomItem}
      />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <PortfolioProvider>
          <PortfolioShell />
        </PortfolioProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
