import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Wrench, Plus, X } from "lucide-react";

interface SkillsFormProps {
  data: string[];
  onChange: (data: string[]) => void;
}

export function SkillsForm({ data, onChange }: SkillsFormProps) {
  const [inputValue, setInputValue] = useState("");

  const addSkill = () => {
    const skill = inputValue.trim();
    if (skill && !data.includes(skill)) {
      onChange([...data, skill]);
      setInputValue("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    onChange(data.filter((skill) => skill !== skillToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  const suggestedSkills = [
    "JavaScript", "TypeScript", "React", "Node.js", "Python",
    "SQL", "AWS", "Docker", "Git", "Agile",
  ].filter((skill) => !data.includes(skill));

  return (
    <div className="space-y-4">
      <h3 className="font-display text-lg font-semibold flex items-center gap-2">
        <Wrench className="h-5 w-5 text-primary" />
        Skills
      </h3>

      <div className="flex gap-2">
        <Input
          placeholder="Add a skill (e.g., JavaScript, Project Management)"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <Button onClick={addSkill} className="shrink-0 gap-2">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>

      {data.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {data.map((skill) => (
            <Badge
              key={skill}
              variant="secondary"
              className="pl-3 pr-1 py-1.5 text-sm gap-1"
            >
              {skill}
              <button
                onClick={() => removeSkill(skill)}
                className="ml-1 p-0.5 rounded-full hover:bg-destructive/20 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {suggestedSkills.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Suggested skills:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedSkills.slice(0, 8).map((skill) => (
              <Button
                key={skill}
                variant="outline"
                size="sm"
                onClick={() => onChange([...data, skill])}
                className="h-7 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                {skill}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
