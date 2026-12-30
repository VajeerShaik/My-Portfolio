import { useState } from "react";
import {
  Calendar,
  Check,
  GraduationCap,
  MapPin,
  Pencil,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Reveal } from "@/components/common/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface AboutSectionProps {
  onEditFullProfile: () => void;
}

export function AboutSection({ onEditFullProfile }: AboutSectionProps) {
  const { data, isEditMode, updateProfile } = usePortfolio();
  const toast = useToast();
  const { profile } = data;

  const [isInlineEditing, setIsInlineEditing] = useState(false);
  const [aboutText, setAboutText] = useState(profile.about_text);
  const [shortIntro, setShortIntro] = useState(profile.short_intro);
  const [university, setUniversity] = useState(profile.university);
  const [specialization, setSpecialization] = useState(profile.specialization);
  const [expectedGraduation, setExpectedGraduation] = useState(profile.expected_graduation);
  const [location, setLocation] = useState(profile.location);
  const [isSaving, setIsSaving] = useState(false);

  const startEdit = () => {
    setAboutText(profile.about_text);
    setShortIntro(profile.short_intro);
    setUniversity(profile.university);
    setSpecialization(profile.specialization);
    setExpectedGraduation(profile.expected_graduation);
    setLocation(profile.location);
    setIsInlineEditing(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        about_text: aboutText.trim(),
        short_intro: shortIntro.trim(),
        university: university.trim(),
        specialization: specialization.trim(),
        expected_graduation: expectedGraduation.trim(),
        location: location.trim(),
      });
      setIsInlineEditing(false);
      toast.success("About Me updated", "Changes are live on your public portfolio.");
    } catch (err) {
      toast.error("Failed to save", err instanceof Error ? err.message : "Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const highlights = [
    {
      icon: User,
      label: "Full Name",
      value: profile.full_name,
    },
    {
      icon: GraduationCap,
      label: "Program & Focus",
      value: `${profile.degree} — ${profile.specialization}`,
    },
    {
      icon: Calendar,
      label: "University & Graduation",
      value: `${profile.university} · Expected ${profile.expected_graduation}`,
    },
    {
      icon: MapPin,
      label: "Location & Status",
      value: `${profile.location} · ${profile.availability_status}`,
    },
  ];

  return (
    <section id="about" className="py-24 relative">
      <div className="section-container">
        <SectionHeader
          badge="About Me"
          title="Driven by Curiosity,"
          highlight="Guided by Data"
          subtitle="A glimpse into my academic foundation, technical interests, and aspirations in Data Science & AI."
          actions={
            isEditMode && !isInlineEditing ? (
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={startEdit}>
                  <Pencil className="h-3.5 w-3.5 text-cyan" />
                  Edit About Me
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={onEditFullProfile}>
                  All Profile Fields
                </Button>
              </div>
            ) : undefined
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Narrative card */}
          <Reveal className="lg:col-span-7">
            <div className="glass-card glow-border rounded-3xl p-7 sm:p-9 h-full flex flex-col justify-between">
              {isInlineEditing ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="inline-about">About Me Story</Label>
                    <Textarea
                      id="inline-about"
                      value={aboutText}
                      onChange={(e) => setAboutText(e.target.value)}
                      rows={5}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inline-intro">Hero Short Introduction</Label>
                    <Textarea
                      id="inline-intro"
                      value={shortIntro}
                      onChange={(e) => setShortIntro(e.target.value)}
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="inline-uni">University</Label>
                      <Input
                        id="inline-uni"
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="inline-spec">Specialization</Label>
                      <Input
                        id="inline-spec"
                        value={specialization}
                        onChange={(e) => setSpecialization(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="inline-grad">Expected Graduation</Label>
                      <Input
                        id="inline-grad"
                        value={expectedGraduation}
                        onChange={(e) => setExpectedGraduation(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="inline-loc">Location</Label>
                      <Input
                        id="inline-loc"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 pt-2">
                    <Button
                      type="button"
                      variant="gradient"
                      size="sm"
                      onClick={handleSave}
                      disabled={isSaving}
                    >
                      <Check className="h-4 w-4" />
                      {isSaving ? "Saving..." : "Save Changes"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsInlineEditing(false)}
                      disabled={isSaving}
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-cyan/25 text-xs font-mono text-cyan-700 dark:text-cyan mb-5">
                      <Sparkles className="h-3.5 w-3.5" />
                      My Story
                    </div>
                    <p className="text-base sm:text-lg leading-[1.85] text-foreground/95 whitespace-pre-line">
                      {profile.about_text}
                    </p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-border/60 flex flex-wrap gap-2">
                    {[
                      "Big Data Analytics",
                      "Python Programming",
                      "Data Science",
                      "Artificial Intelligence",
                      "Machine Learning",
                    ].map((focus) => (
                      <span
                        key={focus}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium bg-blue-500/10 text-blue-700 dark:text-sky-200 border border-blue-500/20"
                      >
                        {focus}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </Reveal>

          {/* Details grid */}
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="grid grid-cols-1 gap-4 h-full">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="glass-card-hover rounded-2xl p-5 flex items-start gap-4"
                  >
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-electric/20 to-cyan/20 border border-cyan/25 flex items-center justify-center text-cyan shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                        {item.label}
                      </p>
                      <p className="text-sm sm:text-[15px] font-semibold text-foreground mt-1 leading-snug">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
