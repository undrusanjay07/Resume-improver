import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Check, FileText, Mail, Lightbulb, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ImprovedResume } from "@/types/resume";

interface ImprovedResumeDisplayProps {
  data: ImprovedResume;
}

export function ImprovedResumeDisplay({ data }: ImprovedResumeDisplayProps) {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const { toast } = useToast();

  const copyToClipboard = async (text: string, section: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedSection(section);
    toast({
      title: "Copied!",
      description: `${section} copied to clipboard`,
    });
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const downloadAsText = () => {
    const content = `IMPROVED RESUME\n${"=".repeat(50)}\n\n${data.improvedContent}\n\n\nCOVER LETTER\n${"=".repeat(50)}\n\n${data.coverLetterParagraph}\n\n\nAI SUGGESTIONS\n${"=".repeat(50)}\n\n${data.suggestions.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;
    
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "improved-resume.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-gradient">
          Your Improved Resume
        </h2>
        <Button variant="outline" onClick={downloadAsText} className="gap-2">
          <Download className="h-4 w-4" />
          Download
        </Button>
      </div>

      <Tabs defaultValue="resume" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="resume" className="gap-2">
            <FileText className="h-4 w-4" />
            Resume
          </TabsTrigger>
          <TabsTrigger value="cover" className="gap-2">
            <Mail className="h-4 w-4" />
            Cover Letter
          </TabsTrigger>
          <TabsTrigger value="suggestions" className="gap-2">
            <Lightbulb className="h-4 w-4" />
            Suggestions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="resume" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-lg">Optimized Resume Content</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(data.improvedContent, "Resume")}
                className="gap-2"
              >
                {copiedSection === "Resume" ? (
                  <Check className="h-4 w-4 text-accent" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Copy
              </Button>
            </CardHeader>
            <CardContent>
              <div className="whitespace-pre-wrap font-mono text-sm bg-muted/50 rounded-lg p-4 max-h-[500px] overflow-y-auto">
                {data.improvedContent}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cover" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-lg">Cover Letter Paragraph</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(data.coverLetterParagraph, "Cover Letter")}
                className="gap-2"
              >
                {copiedSection === "Cover Letter" ? (
                  <Check className="h-4 w-4 text-accent" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Copy
              </Button>
            </CardHeader>
            <CardContent>
              <div className="whitespace-pre-wrap text-foreground bg-muted/50 rounded-lg p-4">
                {data.coverLetterParagraph}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suggestions" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">AI Suggestions</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {data.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex gap-3 p-3 rounded-lg bg-muted/50">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                      {index + 1}
                    </span>
                    <span className="text-foreground">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
