import { Wand2, FileText, Layout, Download, Target, Zap } from "lucide-react";

const features = [
  {
    icon: Wand2,
    title: "AI Resume Improvement",
    description: "Upload your resume and watch AI transform it with powerful action verbs, quantified achievements, and ATS-friendly formatting.",
  },
  {
    icon: FileText,
    title: "Resume Builder",
    description: "Start from scratch with our guided form. AI automatically polishes your content into professional resume language.",
  },
  {
    icon: Layout,
    title: "Professional Templates",
    description: "Choose from Modern, Minimal, ATS-Friendly, or Creative templates. Switch between them instantly.",
  },
  {
    icon: Download,
    title: "PDF Download",
    description: "Export your polished resume as a high-quality PDF with perfect formatting, ready to impress recruiters.",
  },
  {
    icon: Target,
    title: "Job-Tailored Content",
    description: "Paste a job description and get AI-optimized content that speaks directly to what employers want.",
  },
  {
    icon: Zap,
    title: "Cover Letter Generator",
    description: "Generate customized cover letter paragraphs tailored to specific job postings in seconds.",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-20 md:py-32 bg-gradient-subtle">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Everything You Need to
            <span className="text-gradient"> Land That Interview</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Powerful AI tools designed to help you stand out from the competition
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group relative p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-hero mb-4 group-hover:shadow-glow transition-shadow duration-300">
                <feature.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
