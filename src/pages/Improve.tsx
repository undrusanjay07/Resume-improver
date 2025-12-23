import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FileUpload } from "@/components/improve/FileUpload";
import { ResumeTextInput } from "@/components/improve/ResumeTextInput";
import { JobDescriptionInput } from "@/components/improve/JobDescriptionInput";
import { ImprovedResumeDisplay } from "@/components/improve/ImprovedResumeDisplay";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Wand2, Loader2, ArrowRight } from "lucide-react";
import { useResumeAI } from "@/hooks/useResumeAI";
import { useToast } from "@/hooks/use-toast";
import type { ImprovedResume } from "@/types/resume";
import { Link } from "react-router-dom";

export default function Improve() {
  const [resumeContent, setResumeContent] = useState("");
  const [fileName, setFileName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [improvedResume, setImprovedResume] = useState<ImprovedResume | null>(null);
  const { isLoading, error, improveResume } = useResumeAI();
  const { toast } = useToast();

  const handleFileContent = (content: string, name: string) => {
    setResumeContent(content);
    setFileName(name);
  };

  const handleImprove = async () => {
    if (!resumeContent.trim()) {
      toast({
        title: "Resume content required",
        description: "Please upload a file or paste your resume content.",
        variant: "destructive",
      });
      return;
    }

    const result = await improveResume(resumeContent, jobDescription);
    
    if (result) {
      setImprovedResume(result);
      toast({
        title: "Resume improved!",
        description: "Your resume has been enhanced with AI.",
      });
    } else if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* Page Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                <Wand2 className="h-4 w-4" />
                AI Resume Improver
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">
                Transform Your Resume
              </h1>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Upload your existing resume and let AI enhance it with powerful action verbs, 
                quantified achievements, and ATS-friendly formatting.
              </p>
            </div>

            {/* Main Card */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Upload Your Resume</CardTitle>
                <CardDescription>
                  Upload a file or paste your resume content below
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FileUpload onFileContent={handleFileContent} isLoading={isLoading} />
                
                <div className="relative">
                  <Separator />
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-3 text-sm text-muted-foreground">
                    or paste directly
                  </span>
                </div>

                <ResumeTextInput
                  value={resumeContent}
                  onChange={setResumeContent}
                  disabled={isLoading}
                />

                <Separator />

                <JobDescriptionInput
                  value={jobDescription}
                  onChange={setJobDescription}
                  disabled={isLoading}
                />

                <Button
                  variant="hero"
                  size="lg"
                  className="w-full"
                  onClick={handleImprove}
                  disabled={isLoading || !resumeContent.trim()}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Improving Resume...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-5 w-5" />
                      Improve My Resume
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Improved Resume Display */}
            {improvedResume && <ImprovedResumeDisplay data={improvedResume} />}

            {/* CTA to Builder */}
            {!improvedResume && (
              <div className="text-center p-6 rounded-xl bg-gradient-subtle border border-border/50">
                <p className="text-muted-foreground mb-4">
                  Don't have a resume yet? Build one from scratch with our AI-powered builder.
                </p>
                <Link to="/builder">
                  <Button variant="outline" className="gap-2">
                    Build New Resume
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
