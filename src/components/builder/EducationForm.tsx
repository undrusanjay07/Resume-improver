import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Plus, Trash2 } from "lucide-react";
import type { Education } from "@/types/resume";

interface EducationFormProps {
  data: Education[];
  onChange: (data: Education[]) => void;
}

export function EducationForm({ data, onChange }: EducationFormProps) {
  const addEducation = () => {
    const newEducation: Education = {
      id: crypto.randomUUID(),
      institution: "",
      degree: "",
      field: "",
      startDate: "",
      endDate: "",
      gpa: "",
      highlights: "",
    };
    onChange([...data, newEducation]);
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const updated = [...data];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const removeEducation = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          Education
        </h3>
        <Button variant="outline" size="sm" onClick={addEducation} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Education
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-muted-foreground text-sm text-center py-8 border border-dashed rounded-lg">
          No education added yet. Click "Add Education" to get started.
        </p>
      )}

      {data.map((edu, index) => (
        <Card key={edu.id} className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 text-destructive hover:text-destructive"
            onClick={() => removeEducation(index)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <CardContent className="pt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Institution *</Label>
                <Input
                  placeholder="University of Technology"
                  value={edu.institution}
                  onChange={(e) => updateEducation(index, "institution", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Degree *</Label>
                <Input
                  placeholder="Bachelor of Science"
                  value={edu.degree}
                  onChange={(e) => updateEducation(index, "degree", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Field of Study *</Label>
                <Input
                  placeholder="Computer Science"
                  value={edu.field}
                  onChange={(e) => updateEducation(index, "field", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>GPA (Optional)</Label>
                <Input
                  placeholder="3.8/4.0"
                  value={edu.gpa || ""}
                  onChange={(e) => updateEducation(index, "gpa", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input
                  placeholder="Sep 2018"
                  value={edu.startDate}
                  onChange={(e) => updateEducation(index, "startDate", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input
                  placeholder="May 2022"
                  value={edu.endDate}
                  onChange={(e) => updateEducation(index, "endDate", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Highlights (Optional)</Label>
              <Textarea
                placeholder="Relevant coursework, honors, activities..."
                value={edu.highlights || ""}
                onChange={(e) => updateEducation(index, "highlights", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
