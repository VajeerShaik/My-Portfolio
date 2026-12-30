import React, { useEffect, useRef, useState } from "react";
import { Crop, Loader2, Save, Trash2, UploadCloud } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageCropModal } from "@/components/modals/ImageCropModal";

interface ProfileEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfileEditModal({ open, onOpenChange }: ProfileEditModalProps) {
  const { data, updateProfile } = usePortfolio();
  const toast = useToast();
  const { profile } = data;

  const [form, setForm] = useState({
    full_name: profile.full_name,
    greeting: profile.greeting,
    headline: profile.headline,
    tagline: profile.tagline,
    subtitle: profile.subtitle,
    short_intro: profile.short_intro,
    about_text: profile.about_text,
    degree: profile.degree,
    specialization: profile.specialization,
    university: profile.university,
    expected_graduation: profile.expected_graduation,
    location: profile.location,
    availability_status: profile.availability_status,
    contact_email: profile.contact_email,
    profile_photo_url: profile.profile_photo_url,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const objectUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const clearTempObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTempObjectUrl();
  }, []);

  const openCropperWithFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (PNG, JPG, WebP).");
      return;
    }
    clearTempObjectUrl();
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setCropSrc(url);
    setCropOpen(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const openCropperWithCurrentPhoto = () => {
    if (!form.profile_photo_url) return;
    clearTempObjectUrl();
    setCropSrc(form.profile_photo_url);
    setCropOpen(true);
  };

  useEffect(() => {
    if (open) {
      setForm({
        full_name: profile.full_name,
        greeting: profile.greeting,
        headline: profile.headline,
        tagline: profile.tagline,
        subtitle: profile.subtitle,
        short_intro: profile.short_intro,
        about_text: profile.about_text,
        degree: profile.degree,
        specialization: profile.specialization,
        university: profile.university,
        expected_graduation: profile.expected_graduation,
        location: profile.location,
        availability_status: profile.availability_status,
        contact_email: profile.contact_email,
        profile_photo_url: profile.profile_photo_url,
      });
    }
  }, [open, profile]);

  const updateField = (key: keyof typeof form, value: string | null) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile(form);
      toast.success("Profile updated", "Your personal information is now live.");
      onOpenChange(false);
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Profile &amp; Photo</DialogTitle>
          <DialogDescription>
            Update your profile photo, hero introduction, About Me, academic details, and contact email.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2.5">
            <Label>Profile Photo (With Crop)</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => openCropperWithFile(e.target.files?.[0])}
            />

            <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-border/80 bg-background/50 p-4">
              <div className="relative h-20 w-20 rounded-full overflow-hidden border-2 border-cyan/50 bg-[#080D1A] shrink-0 flex items-center justify-center">
                {form.profile_photo_url ? (
                  <img
                    src={form.profile_photo_url}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-mono text-muted-foreground">No Photo</span>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <p className="text-xs text-muted-foreground">
                  Upload any photo — you can drag, zoom, and rotate it inside the circle before saving.
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <Button
                    type="button"
                    variant="gradient"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <UploadCloud className="h-3.5 w-3.5" />
                    {form.profile_photo_url ? "Change Photo" : "Upload Photo"}
                  </Button>
                  {form.profile_photo_url && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={openCropperWithCurrentPhoto}
                      >
                        <Crop className="h-3.5 w-3.5 text-cyan" />
                        Crop / Adjust
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => updateField("profile_photo_url", null)}
                        aria-label="Remove profile photo"
                      >
                        <Trash2 className="h-4 w-4 text-rose-400" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prof-name">Full Name</Label>
              <Input
                id="prof-name"
                value={form.full_name}
                onChange={(e) => updateField("full_name", e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-greeting">Hero Greeting</Label>
              <Input
                id="prof-greeting"
                value={form.greeting}
                onChange={(e) => updateField("greeting", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-headline">Main Heading</Label>
              <Input
                id="prof-headline"
                value={form.headline}
                onChange={(e) => updateField("headline", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-status">Availability Badge</Label>
              <Input
                id="prof-status"
                value={form.availability_status}
                onChange={(e) => updateField("availability_status", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-tagline">Tagline</Label>
            <Input
              id="prof-tagline"
              value={form.tagline}
              onChange={(e) => updateField("tagline", e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-subtitle">Subtitle</Label>
            <Input
              id="prof-subtitle"
              value={form.subtitle}
              onChange={(e) => updateField("subtitle", e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-intro">Hero Short Introduction</Label>
            <Textarea
              id="prof-intro"
              value={form.short_intro}
              onChange={(e) => updateField("short_intro", e.target.value)}
              rows={2}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-about">About Me</Label>
            <Textarea
              id="prof-about"
              value={form.about_text}
              onChange={(e) => updateField("about_text", e.target.value)}
              rows={4}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prof-degree">Degree</Label>
              <Input
                id="prof-degree"
                value={form.degree}
                onChange={(e) => updateField("degree", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-spec">Specialization</Label>
              <Input
                id="prof-spec"
                value={form.specialization}
                onChange={(e) => updateField("specialization", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-uni">University</Label>
              <Input
                id="prof-uni"
                value={form.university}
                onChange={(e) => updateField("university", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-grad">Expected Graduation</Label>
              <Input
                id="prof-grad"
                value={form.expected_graduation}
                onChange={(e) => updateField("expected_graduation", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-location">Location</Label>
              <Input
                id="prof-location"
                value={form.location}
                onChange={(e) => updateField("location", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-email">Contact Email</Label>
              <Input
                id="prof-email"
                type="email"
                value={form.contact_email}
                onChange={(e) => updateField("contact_email", e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="gradient" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <ImageCropModal
      open={cropOpen}
      imageSrc={cropSrc}
      onOpenChange={(nextOpen) => {
        setCropOpen(nextOpen);
        if (!nextOpen) clearTempObjectUrl();
      }}
      onCropped={(uploadedUrl) => {
        updateField("profile_photo_url", uploadedUrl);
        toast.success("Photo cropped!", "Click Save Changes to publish it on your Hero section.");
      }}
    />
  </>
  );
}
