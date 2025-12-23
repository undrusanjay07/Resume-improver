import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { FileText } from "lucide-react";

interface ResumeTextInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function ResumeTextInput({ value, onChange, disabled }: ResumeTextInputProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
          <FileText className="h-4 w-4 text-primary" />
        </div>
        <Label className="text-base font-medium">Resume Content</Label>
      </div>
      <Textarea
        placeholder="Paste your resume text here, or upload a file above..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="min-h-[300px] resize-none font-mono text-sm"
      />
      <p className="text-xs text-muted-foreground">
        Include your work experience, education, skills, and achievements
      </p>
    </div>
  );
}
