import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Briefcase } from "lucide-react";

interface JobDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function JobDescriptionInput({ value, onChange, disabled }: JobDescriptionInputProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10">
          <Briefcase className="h-4 w-4 text-accent" />
        </div>
        <Label className="text-base font-medium">Job Description (Optional)</Label>
      </div>
      <Textarea
        placeholder="Paste the job description here for tailored improvements and cover letter content..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="min-h-[150px] resize-none"
      />
      <p className="text-xs text-muted-foreground">
        Adding a job description helps AI tailor your resume to specific requirements
      </p>
    </div>
  );
}
