import { Upload, Wand2, Download, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Upload or Build",
    description: "Upload your existing resume or use our guided builder to create one from scratch.",
  },
  {
    icon: Wand2,
    step: "02",
    title: "AI Enhancement",
    description: "Our AI analyzes and improves your content with powerful language and achievements.",
  },
  {
    icon: CheckCircle,
    step: "03",
    title: "Review & Customize",
    description: "Preview your improved resume, choose a template, and make any final adjustments.",
  },
  {
    icon: Download,
    step: "04",
    title: "Download PDF",
    description: "Export your polished, ATS-friendly resume as a professional PDF document.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-20 md:py-32">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            How It
            <span className="text-gradient"> Works</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Four simple steps to a resume that gets interviews
          </p>
        </div>

        <div className="relative">
          {/* Connection Line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-border hidden lg:block" />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="relative text-center animate-slide-up"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                {/* Step Circle */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-hero shadow-lg shadow-glow mb-4">
                    <step.icon className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <span className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">
                    {step.step}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
