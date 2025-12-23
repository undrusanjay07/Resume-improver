import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { FolderGit2, Plus, Trash2 } from "lucide-react";
import type { Project } from "@/types/resume";

interface ProjectsFormProps {
  data: Project[];
  onChange: (data: Project[]) => void;
}

export function ProjectsForm({ data, onChange }: ProjectsFormProps) {
  const addProject = () => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name: "",
      description: "",
      technologies: [],
      link: "",
      highlights: [""],
    };
    onChange([...data, newProject]);
  };

  const updateProject = (index: number, field: keyof Project, value: any) => {
    const updated = [...data];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const removeProject = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  const updateHighlight = (projIndex: number, hlIndex: number, value: string) => {
    const updated = [...data];
    updated[projIndex].highlights[hlIndex] = value;
    onChange(updated);
  };

  const addHighlight = (projIndex: number) => {
    const updated = [...data];
    updated[projIndex].highlights.push("");
    onChange(updated);
  };

  const removeHighlight = (projIndex: number, hlIndex: number) => {
    const updated = [...data];
    updated[projIndex].highlights = updated[projIndex].highlights.filter((_, i) => i !== hlIndex);
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold flex items-center gap-2">
          <FolderGit2 className="h-5 w-5 text-primary" />
          Projects
        </h3>
        <Button variant="outline" size="sm" onClick={addProject} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Project
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-muted-foreground text-sm text-center py-8 border border-dashed rounded-lg">
          No projects added yet. Click "Add Project" to showcase your work.
        </p>
      )}

      {data.map((project, index) => (
        <Card key={project.id} className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 text-destructive hover:text-destructive"
            onClick={() => removeProject(index)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <CardContent className="pt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Project Name *</Label>
                <Input
                  placeholder="E-commerce Platform"
                  value={project.name}
                  onChange={(e) => updateProject(index, "name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Link (Optional)</Label>
                <Input
                  placeholder="https://github.com/..."
                  value={project.link || ""}
                  onChange={(e) => updateProject(index, "link", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Brief description of the project and your role..."
                value={project.description}
                onChange={(e) => updateProject(index, "description", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Technologies Used</Label>
              <Input
                placeholder="React, Node.js, PostgreSQL (comma-separated)"
                value={project.technologies.join(", ")}
                onChange={(e) =>
                  updateProject(
                    index,
                    "technologies",
                    e.target.value.split(",").map((t) => t.trim()).filter(Boolean)
                  )
                }
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Key Highlights</Label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => addHighlight(index)}
                  className="gap-1 text-xs"
                >
                  <Plus className="h-3 w-3" />
                  Add
                </Button>
              </div>
              {project.highlights.map((highlight, hlIndex) => (
                <div key={hlIndex} className="flex gap-2">
                  <Input
                    placeholder="Built feature that improved..."
                    value={highlight}
                    onChange={(e) => updateHighlight(index, hlIndex, e.target.value)}
                  />
                  {project.highlights.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeHighlight(index, hlIndex)}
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
