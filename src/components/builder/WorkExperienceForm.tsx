import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Briefcase, Plus, Trash2 } from "lucide-react";
import type { WorkExperience } from "@/types/resume";

interface WorkExperienceFormProps {
  data: WorkExperience[];
  onChange: (data: WorkExperience[]) => void;
}

export function WorkExperienceForm({ data, onChange }: WorkExperienceFormProps) {
  const addExperience = () => {
    const newExperience: WorkExperience = {
      id: crypto.randomUUID(),
      company: "",
      position: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      description: "",
      achievements: [""],
    };
    onChange([...data, newExperience]);
  };

  const updateExperience = (index: number, field: keyof WorkExperience, value: any) => {
    const updated = [...data];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const removeExperience = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  const updateAchievement = (expIndex: number, achIndex: number, value: string) => {
    const updated = [...data];
    updated[expIndex].achievements[achIndex] = value;
    onChange(updated);
  };

  const addAchievement = (expIndex: number) => {
    const updated = [...data];
    updated[expIndex].achievements.push("");
    onChange(updated);
  };

  const removeAchievement = (expIndex: number, achIndex: number) => {
    const updated = [...data];
    updated[expIndex].achievements = updated[expIndex].achievements.filter((_, i) => i !== achIndex);
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-primary" />
          Work Experience
        </h3>
        <Button variant="outline" size="sm" onClick={addExperience} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Experience
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-muted-foreground text-sm text-center py-8 border border-dashed rounded-lg">
          No work experience added yet. Click "Add Experience" to get started.
        </p>
      )}

      {data.map((exp, index) => (
        <Card key={exp.id} className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 text-destructive hover:text-destructive"
            onClick={() => removeExperience(index)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <CardContent className="pt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Company *</Label>
                <Input
                  placeholder="Tech Company Inc."
                  value={exp.company}
                  onChange={(e) => updateExperience(index, "company", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Position *</Label>
                <Input
                  placeholder="Senior Software Engineer"
                  value={exp.position}
                  onChange={(e) => updateExperience(index, "position", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input
                  placeholder="San Francisco, CA"
                  value={exp.location || ""}
                  onChange={(e) => updateExperience(index, "location", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input
                  placeholder="Jan 2020"
                  value={exp.startDate}
                  onChange={(e) => updateExperience(index, "startDate", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input
                  placeholder="Present"
                  value={exp.endDate}
                  onChange={(e) => updateExperience(index, "endDate", e.target.value)}
                  disabled={exp.current}
                />
              </div>
              <div className="flex items-center space-x-2 pt-6">
                <Checkbox
                  id={`current-${index}`}
                  checked={exp.current}
                  onCheckedChange={(checked) => {
                    updateExperience(index, "current", checked);
                    if (checked) updateExperience(index, "endDate", "Present");
                  }}
                />
                <Label htmlFor={`current-${index}`} className="text-sm">
                  I currently work here
                </Label>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Role Description</Label>
              <Textarea
                placeholder="Brief description of your role and responsibilities..."
                value={exp.description}
                onChange={(e) => updateExperience(index, "description", e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Key Achievements</Label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => addAchievement(index)}
                  className="gap-1 text-xs"
                >
                  <Plus className="h-3 w-3" />
                  Add
                </Button>
              </div>
              {exp.achievements.map((achievement, achIndex) => (
                <div key={achIndex} className="flex gap-2">
                  <Input
                    placeholder="Increased sales by 25% through..."
                    value={achievement}
                    onChange={(e) => updateAchievement(index, achIndex, e.target.value)}
                  />
                  {exp.achievements.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeAchievement(index, achIndex)}
                      className="shrink-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
