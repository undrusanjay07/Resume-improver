import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { User } from "lucide-react";

interface SummaryFormProps {
  value: string;
  onChange: (value: string) => void;
}

export function SummaryForm({ value, onChange }: SummaryFormProps) {
  return (
    <div className="space-y-3">
      <h3 className="font-display text-lg font-semibold flex items-center gap-2">
        <User className="h-5 w-5 text-primary" />
        Professional Summary (Optional)
      </h3>
      <Textarea
        placeholder="A brief 2-3 sentence summary highlighting your experience and career goals. AI will help polish this!"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[100px]"
      />
      <p className="text-xs text-muted-foreground">
        This will appear at the top of your resume. Leave blank to let AI generate one based on your experience.
      </p>
    </div>
  );
}
