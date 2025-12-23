import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Award, Plus, Trash2 } from "lucide-react";
import type { Certification } from "@/types/resume";

interface CertificationsFormProps {
  data: Certification[];
  onChange: (data: Certification[]) => void;
}

export function CertificationsForm({ data, onChange }: CertificationsFormProps) {
  const addCertification = () => {
    const newCert: Certification = {
      id: crypto.randomUUID(),
      name: "",
      issuer: "",
      date: "",
      link: "",
    };
    onChange([...data, newCert]);
  };

  const updateCertification = (index: number, field: keyof Certification, value: string) => {
    const updated = [...data];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const removeCertification = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold flex items-center gap-2">
          <Award className="h-5 w-5 text-primary" />
          Certifications
        </h3>
        <Button variant="outline" size="sm" onClick={addCertification} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Certification
        </Button>
      </div>

      {data.length === 0 && (
        <p className="text-muted-foreground text-sm text-center py-8 border border-dashed rounded-lg">
          No certifications added yet. Add your professional certifications here.
        </p>
      )}

      {data.map((cert, index) => (
        <Card key={cert.id} className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 text-destructive hover:text-destructive"
            onClick={() => removeCertification(index)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <CardContent className="pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Certification Name *</Label>
                <Input
                  placeholder="AWS Solutions Architect"
                  value={cert.name}
                  onChange={(e) => updateCertification(index, "name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Issuing Organization *</Label>
                <Input
                  placeholder="Amazon Web Services"
                  value={cert.issuer}
                  onChange={(e) => updateCertification(index, "issuer", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Date Obtained</Label>
                <Input
                  placeholder="March 2023"
                  value={cert.date}
                  onChange={(e) => updateCertification(index, "date", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Credential Link (Optional)</Label>
                <Input
                  placeholder="https://verify.cert..."
                  value={cert.link || ""}
                  onChange={(e) => updateCertification(index, "link", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
