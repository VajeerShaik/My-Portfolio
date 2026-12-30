import React, { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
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
import type { Education } from "@/types/portfolio";

interface EducationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingEducation: Education | null;
}

export function EducationModal({
  open,
  onOpenChange,
  editingEducation,
}: EducationModalProps) {
  const { addEducation, updateEducation } = usePortfolio();
  const toast = useToast();

  const [degree, setDegree] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [institution, setInstitution] = useState("");
  const [startYear, setStartYear] = useState("");
  const [endYear, setEndYear] = useState("");
  const [status, setStatus] = useState("");
  const [grade, setGrade] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingEducation) {
      setDegree(editingEducation.degree);
      setSpecialization(editingEducation.specialization ?? "");
      setInstitution(editingEducation.institution);
      setStartYear(editingEducation.start_year ?? "");
      setEndYear(editingEducation.end_year);
      setStatus(editingEducation.status);
      setGrade(editingEducation.grade ?? "");
      setDescription(editingEducation.description ?? "");
    } else {
      setDegree("");
      setSpecialization("");
      setInstitution("");
      setStartYear("");
      setEndYear("");
      setStatus("Expected Graduation");
      setGrade("");
      setDescription("");
    }
  }, [open, editingEducation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!degree.trim() || !institution.trim() || !endYear.trim()) return;

    setIsSaving(true);
    try {
      const payload = {
        degree: degree.trim(),
        specialization: specialization.trim() || null,
        institution: institution.trim(),
        start_year: startYear.trim() || null,
        end_year: endYear.trim(),
        status: status.trim() || `Expected ${endYear.trim()}`,
        grade: grade.trim() || null,
        description: description.trim() || null,
      };
      if (editingEducation) {
        await updateEducation(editingEducation.id, payload);
        toast.success("Education updated", "Academic details saved.");
      } else {
        await addEducation(payload);
        toast.success("Education added", "New academic entry saved.");
      }
      onOpenChange(false);
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editingEducation ? "Edit Education" : "Add Education"}
          </DialogTitle>
          <DialogDescription>
            Update your degree, specialization, university, and graduation details.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="edu-degree">Degree / Program</Label>
            <Input
              id="edu-degree"
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              placeholder="Bachelor of Technology (B.Tech)"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edu-spec">Specialization (Optional)</Label>
            <Input
              id="edu-spec"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Big Data Analytics"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edu-inst">University / Institution</Label>
            <Input
              id="edu-inst"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Parul University"
              required
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="edu-start">Start Year</Label>
              <Input
                id="edu-start"
                value={startYear}
                onChange={(e) => setStartYear(e.target.value)}
                placeholder="2024"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edu-end">End / Expected</Label>
              <Input
                id="edu-end"
                value={endYear}
                onChange={(e) => setEndYear(e.target.value)}
                placeholder="2028"
                required
              />
            </div>
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <Label htmlFor="edu-grade">Grade (Optional)</Label>
              <Input
                id="edu-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder="e.g., CGPA"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edu-status">Status Badge</Label>
            <Input
              id="edu-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              placeholder="Expected Graduation: 2028"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edu-desc">Description (Optional)</Label>
            <Textarea
              id="edu-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Key coursework or focus areas..."
            />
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
                  Save Education
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
