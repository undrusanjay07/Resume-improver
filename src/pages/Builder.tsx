import { useState, useRef } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PersonalInfoForm } from "@/components/builder/PersonalInfoForm";
import { SummaryForm } from "@/components/builder/SummaryForm";
import { EducationForm } from "@/components/builder/EducationForm";
import { WorkExperienceForm } from "@/components/builder/WorkExperienceForm";
import { SkillsForm } from "@/components/builder/SkillsForm";
import { ProjectsForm } from "@/components/builder/ProjectsForm";
import { CertificationsForm } from "@/components/builder/CertificationsForm";
import { AchievementsForm } from "@/components/builder/AchievementsForm";
import { TemplateSelector } from "@/components/templates/TemplateSelector";
import { ResumePreview } from "@/components/templates/ResumePreview";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PenTool, Eye, Download, Wand2, Loader2 } from "lucide-react";
import { useResumeAI } from "@/hooks/useResumeAI";
import { useToast } from "@/hooks/use-toast";
import type { ResumeData, TemplateType } from "@/types/resume";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const initialResumeData: ResumeData = {
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    linkedin: "",
    github: "",
    location: "",
    website: "",
  },
  summary: "",
  education: [],
  workExperience: [],
  skills: [],
  projects: [],
  certifications: [],
  achievements: [],
};

export default function Builder() {
  const [resumeData, setResumeData] = useState<ResumeData>(initialResumeData);
  const [template, setTemplate] = useState<TemplateType>("modern");
  const [isPolishing, setIsPolishing] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const { generateResume } = useResumeAI();
  const { toast } = useToast();

  const updateField = <K extends keyof ResumeData>(field: K, value: ResumeData[K]) => {
    setResumeData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePolish = async () => {
    setIsPolishing(true);
    
    try {
      const result = await generateResume(resumeData);
      
      if (result) {
        setResumeData((prev) => ({
          ...prev,
          summary: result.summary || prev.summary,
        }));
        toast({
          title: "Resume polished!",
          description: "AI has enhanced your resume content.",
        });
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to polish resume. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPolishing(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!previewRef.current) return;

    setIsGeneratingPDF(true);
    
    try {
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "px",
        format: [canvas.width / 2, canvas.height / 2],
      });

      pdf.addImage(imgData, "PNG", 0, 0, canvas.width / 2, canvas.height / 2);
      
      const fileName = resumeData.personalInfo.fullName
        ? `${resumeData.personalInfo.fullName.replace(/\s+/g, "_")}_Resume.pdf`
        : "Resume.pdf";
      
      pdf.save(fileName);
      
      toast({
        title: "PDF Downloaded!",
        description: `Your resume has been saved as ${fileName}`,
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4">
          {/* Page Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
              <PenTool className="h-4 w-4" />
              AI Resume Builder
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">
              Build Your Resume
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Fill in your details and let AI polish your content into professional resume language.
            </p>
          </div>

          {/* Main Layout */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <div className="space-y-6">
              <Tabs defaultValue="info" className="w-full">
                <TabsList className="grid grid-cols-4 mb-4">
                  <TabsTrigger value="info">Info</TabsTrigger>
                  <TabsTrigger value="experience">Experience</TabsTrigger>
                  <TabsTrigger value="skills">Skills</TabsTrigger>
                  <TabsTrigger value="more">More</TabsTrigger>
                </TabsList>

                <Card>
                  <CardContent className="pt-6 space-y-8">
                    <TabsContent value="info" className="mt-0 space-y-8">
                      <PersonalInfoForm
                        data={resumeData.personalInfo}
                        onChange={(data) => updateField("personalInfo", data)}
                      />
                      <SummaryForm
                        value={resumeData.summary || ""}
                        onChange={(value) => updateField("summary", value)}
                      />
                      <EducationForm
                        data={resumeData.education}
                        onChange={(data) => updateField("education", data)}
                      />
                    </TabsContent>

                    <TabsContent value="experience" className="mt-0 space-y-8">
                      <WorkExperienceForm
                        data={resumeData.workExperience}
                        onChange={(data) => updateField("workExperience", data)}
                      />
                      <ProjectsForm
                        data={resumeData.projects}
                        onChange={(data) => updateField("projects", data)}
                      />
                    </TabsContent>

                    <TabsContent value="skills" className="mt-0 space-y-8">
                      <SkillsForm
                        data={resumeData.skills}
                        onChange={(data) => updateField("skills", data)}
                      />
                      <CertificationsForm
                        data={resumeData.certifications}
                        onChange={(data) => updateField("certifications", data)}
                      />
                    </TabsContent>

                    <TabsContent value="more" className="mt-0 space-y-8">
                      <AchievementsForm
                        data={resumeData.achievements}
                        onChange={(data) => updateField("achievements", data)}
                      />
                    </TabsContent>
                  </CardContent>
                </Card>
              </Tabs>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={handlePolish}
                  disabled={isPolishing}
                >
                  {isPolishing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Wand2 className="h-4 w-4" />
                  )}
                  Polish with AI
                </Button>
                <Button
                  variant="hero"
                  className="flex-1 gap-2"
                  onClick={handleDownloadPDF}
                  disabled={isGeneratingPDF}
                >
                  {isGeneratingPDF ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Download PDF
                </Button>
              </div>
            </div>

            {/* Preview Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Eye className="h-4 w-4" />
                  <span className="text-sm font-medium">Live Preview</span>
                </div>
              </div>

              <TemplateSelector selected={template} onSelect={setTemplate} />

              <ResumePreview ref={previewRef} data={resumeData} template={template} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
