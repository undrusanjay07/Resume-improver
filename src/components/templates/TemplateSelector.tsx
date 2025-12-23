import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import type { TemplateType } from "@/types/resume";

interface TemplateSelectorProps {
  selected: TemplateType;
  onSelect: (template: TemplateType) => void;
}

const templates: { id: TemplateType; name: string; description: string }[] = [
  {
    id: "modern",
    name: "Modern",
    description: "Clean design with subtle accents",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Simple and elegant layout",
  },
  {
    id: "ats-friendly",
    name: "ATS-Friendly",
    description: "Optimized for applicant tracking systems",
  },
  {
    id: "creative",
    name: "Creative",
    description: "Stand out with unique styling",
  },
];

export function TemplateSelector({ selected, onSelect }: TemplateSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="font-display text-lg font-semibold">Choose Template</h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelect(template.id)}
            className={cn(
              "relative p-4 rounded-xl border-2 text-left transition-all duration-200",
              selected === template.id
                ? "border-primary bg-primary/5 shadow-md"
                : "border-border hover:border-primary/50 hover:bg-muted/50"
            )}
          >
            {selected === template.id && (
              <div className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                <Check className="h-3 w-3 text-primary-foreground" />
              </div>
            )}
            <div className="font-medium text-sm">{template.name}</div>
            <div className="text-xs text-muted-foreground mt-1">{template.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
