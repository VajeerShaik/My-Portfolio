import React, { useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Send,
  ShieldCheck,
} from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Reveal } from "@/components/common/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ContactSectionProps {
  onEditContactInfo: () => void;
}

export function ContactSection({ onEditContactInfo }: ContactSectionProps) {
  const { data, isEditMode, submitContactMessage, authMode } = usePortfolio();
  const toast = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = "Please enter a valid email address.";
    if (subject.trim().length < 2) next.subject = "Please add a short subject.";
    if (message.trim().length < 5)
      next.message = "Please write a message (at least 5 characters).";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await submitContactMessage({
        full_name: fullName,
        email,
        subject,
        message,
      });
      setSubmitted(true);
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setErrors({});
      toast.success(
        "Message sent!",
        authMode === "supabase"
          ? "Your message was securely saved for Shaik Vajeer Babu."
          : "Saved in Local Preview inbox (connect Supabase for live cloud delivery)."
      );
    } catch (err) {
      toast.error(
        "Failed to send message",
        err instanceof Error ? err.message : "Please try again shortly."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 relative">
      <div className="section-container">
        <SectionHeader
          badge="Contact Me"
          title="Let's Start a"
          highlight="Conversation"
          subtitle="Have an internship opportunity, collaboration idea, learning resource, or just want to say hello? Send a message below."
          actions={
            isEditMode ? (
              <Button type="button" variant="outline" size="sm" onClick={onEditContactInfo}>
                <Pencil className="h-3.5 w-3.5 text-cyan" />
                Edit Contact Info
              </Button>
            ) : undefined
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-6xl mx-auto">
          {/* Info Panel */}
          <Reveal className="lg:col-span-5 space-y-4">
            <div className="glass-card glow-border rounded-3xl p-7 h-full flex flex-col justify-between">
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-display font-bold">
                    Reach out directly
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                    I&apos;m always excited to connect with mentors, fellow students, recruiters, and data science enthusiasts.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-background/50 border border-border/70">
                    <div className="h-10 w-10 rounded-xl bg-cyan/10 border border-cyan/25 flex items-center justify-center text-cyan shrink-0">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                        Email Address
                      </p>
                      <a
                        href={`mailto:${data.profile.contact_email}`}
                        className="text-sm font-medium text-foreground hover:text-cyan transition-colors break-all"
                      >
                        {data.profile.contact_email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-background/50 border border-border/70">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-cyan shrink-0">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                        University &amp; Location
                      </p>
                      <p className="text-sm font-medium">
                        {data.profile.university} &middot; {data.profile.location}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-border/60 flex items-center gap-2.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>
                  Messages are securely stored and visible only to the authenticated portfolio owner.
                </span>
              </div>
            </div>
          </Reveal>

          {/* Form Panel */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="glass-card rounded-3xl p-7 sm:p-9">
              {submitted && (
                <div className="mb-6 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-emerald-700 dark:text-emerald-200">
                      Thank you for reaching out!
                    </p>
                    <p className="text-xs text-emerald-700/80 dark:text-emerald-200/80 mt-0.5">
                      Your message has been delivered securely. Feel free to send another note below.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact-name">Full Name</Label>
                    <Input
                      id="contact-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                    />
                    {errors.fullName && (
                      <p className="text-xs text-rose-400">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-email">Email Address</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                    {errors.email && (
                      <p className="text-xs text-rose-400">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-subject">Subject</Label>
                  <Input
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Internship opportunity / Collaboration / Hello"
                  />
                  {errors.subject && (
                    <p className="text-xs text-rose-400">{errors.subject}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-message">Message</Label>
                  <Textarea
                    id="contact-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    rows={5}
                  />
                  {errors.message && (
                    <p className="text-xs text-rose-400">{errors.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="gradient"
                  size="lg"
                  className="w-full sm:w-auto"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
