import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trophy, Plus, Trash2 } from "lucide-react";

interface AchievementsFormProps {
  data: string[];
  onChange: (data: string[]) => void;
}

export function AchievementsForm({ data, onChange }: AchievementsFormProps) {
  const addAchievement = () => {
    onChange([...data, ""]);
  };

  const updateAchievement = (index: number, value: string) => {
    const updated = [...data];
    updated[index] = value;
    onChange(updated);
  };

  const removeAchievement = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          Achievements & Awards
        </h3>
        <Button variant="outline" size="sm" onClick={addAchievement} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Achievement
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-muted-foreground text-sm text-center py-8 border border-dashed rounded-lg">
          Add notable achievements, awards, or recognition you've received.
        </p>
      )}

      {data.map((achievement, index) => (
        <div key={index} className="flex gap-2">
          <Input
            placeholder="Won hackathon with AI-powered solution..."
            value={achievement}
            onChange={(e) => updateAchievement(index, e.target.value)}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeAchievement(index)}
            className="shrink-0 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}
