import { forwardRef } from "react";
import type { ResumeData, TemplateType } from "@/types/resume";
import { cn } from "@/lib/utils";

interface ResumePreviewProps {
  data: ResumeData;
  template: TemplateType;
}

export const ResumePreview = forwardRef<HTMLDivElement, ResumePreviewProps>(
  ({ data, template }, ref) => {
    const baseStyles = "w-full bg-white text-gray-900 p-8 min-h-[1056px] shadow-lg";

    const renderModern = () => (
      <div className={cn(baseStyles, "font-sans")}>
        {/* Header */}
        <div className="border-b-2 border-blue-500 pb-4 mb-6">
          <h1 className="text-3xl font-bold text-gray-900">{data.personalInfo.fullName || "Your Name"}</h1>
          <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
            {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
            {data.personalInfo.phone && <span>• {data.personalInfo.phone}</span>}
            {data.personalInfo.location && <span>• {data.personalInfo.location}</span>}
            {data.personalInfo.linkedin && <span>• {data.personalInfo.linkedin}</span>}
            {data.personalInfo.github && <span>• {data.personalInfo.github}</span>}
          </div>
        </div>

        {/* Summary */}
        {data.summary && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-blue-600 uppercase tracking-wide mb-2">Summary</h2>
            <p className="text-sm text-gray-700 leading-relaxed">{data.summary}</p>
          </div>
        )}

        {/* Experience */}
        {data.workExperience.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-blue-600 uppercase tracking-wide mb-3">Experience</h2>
            {data.workExperience.map((exp) => (
              <div key={exp.id} className="mb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">{exp.position}</h3>
                    <p className="text-sm text-gray-600">{exp.company}{exp.location && `, ${exp.location}`}</p>
                  </div>
                  <span className="text-sm text-gray-500">{exp.startDate} - {exp.endDate}</span>
                </div>
                {exp.description && <p className="text-sm text-gray-700 mt-1">{exp.description}</p>}
                {exp.achievements.filter(Boolean).length > 0 && (
                  <ul className="list-disc list-inside mt-2 text-sm text-gray-700 space-y-1">
                    {exp.achievements.filter(Boolean).map((ach, i) => (
                      <li key={i}>{ach}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-blue-600 uppercase tracking-wide mb-3">Education</h2>
            {data.education.map((edu) => (
              <div key={edu.id} className="mb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">{edu.degree} in {edu.field}</h3>
                    <p className="text-sm text-gray-600">{edu.institution}</p>
                  </div>
                  <span className="text-sm text-gray-500">{edu.startDate} - {edu.endDate}</span>
                </div>
                {edu.gpa && <p className="text-sm text-gray-500">GPA: {edu.gpa}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {data.skills.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-blue-600 uppercase tracking-wide mb-2">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-blue-600 uppercase tracking-wide mb-3">Projects</h2>
            {data.projects.map((proj) => (
              <div key={proj.id} className="mb-3">
                <h3 className="font-semibold text-gray-900">{proj.name}</h3>
                <p className="text-sm text-gray-700">{proj.description}</p>
                {proj.technologies.length > 0 && (
                  <p className="text-xs text-gray-500 mt-1">Technologies: {proj.technologies.join(", ")}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Certifications */}
        {data.certifications.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-blue-600 uppercase tracking-wide mb-2">Certifications</h2>
            {data.certifications.map((cert) => (
              <div key={cert.id} className="mb-2">
                <span className="font-medium text-gray-900">{cert.name}</span>
                <span className="text-sm text-gray-600"> - {cert.issuer} ({cert.date})</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );

    const renderMinimal = () => (
      <div className={cn(baseStyles, "font-serif")}>
        <div className="text-center mb-8">
          <h1 className="text-2xl font-light tracking-widest uppercase text-gray-800">
            {data.personalInfo.fullName || "Your Name"}
          </h1>
          <div className="flex justify-center flex-wrap gap-2 mt-2 text-sm text-gray-500">
            {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
            {data.personalInfo.phone && <span>| {data.personalInfo.phone}</span>}
            {data.personalInfo.location && <span>| {data.personalInfo.location}</span>}
          </div>
        </div>

        {data.summary && (
          <div className="mb-6 text-center">
            <p className="text-sm text-gray-600 italic max-w-xl mx-auto">{data.summary}</p>
          </div>
        )}

        {data.workExperience.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400 border-b border-gray-200 pb-1 mb-4">
              Experience
            </h2>
            {data.workExperience.map((exp) => (
              <div key={exp.id} className="mb-4">
                <div className="flex justify-between">
                  <span className="font-medium">{exp.position}</span>
                  <span className="text-sm text-gray-500">{exp.startDate} - {exp.endDate}</span>
                </div>
                <p className="text-sm text-gray-600">{exp.company}</p>
                <ul className="list-disc list-inside mt-1 text-sm text-gray-700">
                  {exp.achievements.filter(Boolean).map((ach, i) => <li key={i}>{ach}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}

        {data.education.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400 border-b border-gray-200 pb-1 mb-4">
              Education
            </h2>
            {data.education.map((edu) => (
              <div key={edu.id} className="mb-2">
                <div className="flex justify-between">
                  <span className="font-medium">{edu.degree} - {edu.field}</span>
                  <span className="text-sm text-gray-500">{edu.endDate}</span>
                </div>
                <p className="text-sm text-gray-600">{edu.institution}</p>
              </div>
            ))}
          </div>
        )}

        {data.skills.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400 border-b border-gray-200 pb-1 mb-3">
              Skills
            </h2>
            <p className="text-sm text-gray-700">{data.skills.join(" • ")}</p>
          </div>
        )}
      </div>
    );

    const renderATSFriendly = () => (
      <div className={cn(baseStyles, "font-sans text-black")}>
        <div className="mb-4">
          <h1 className="text-xl font-bold">{data.personalInfo.fullName || "Your Name"}</h1>
          <p className="text-sm">
            {[data.personalInfo.email, data.personalInfo.phone, data.personalInfo.location]
              .filter(Boolean)
              .join(" | ")}
          </p>
          <p className="text-sm">
            {[data.personalInfo.linkedin, data.personalInfo.github, data.personalInfo.website]
              .filter(Boolean)
              .join(" | ")}
          </p>
        </div>

        {data.summary && (
          <div className="mb-4">
            <h2 className="font-bold border-b border-black mb-1">PROFESSIONAL SUMMARY</h2>
            <p className="text-sm">{data.summary}</p>
          </div>
        )}

        {data.workExperience.length > 0 && (
          <div className="mb-4">
            <h2 className="font-bold border-b border-black mb-2">WORK EXPERIENCE</h2>
            {data.workExperience.map((exp) => (
              <div key={exp.id} className="mb-3">
                <p className="font-semibold">{exp.position}</p>
                <p className="text-sm">{exp.company} | {exp.location} | {exp.startDate} - {exp.endDate}</p>
                <ul className="list-disc list-inside text-sm mt-1">
                  {exp.achievements.filter(Boolean).map((ach, i) => <li key={i}>{ach}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}

        {data.education.length > 0 && (
          <div className="mb-4">
            <h2 className="font-bold border-b border-black mb-2">EDUCATION</h2>
            {data.education.map((edu) => (
              <div key={edu.id} className="mb-2">
                <p className="font-semibold">{edu.degree} in {edu.field}</p>
                <p className="text-sm">{edu.institution} | {edu.startDate} - {edu.endDate}</p>
              </div>
            ))}
          </div>
        )}

        {data.skills.length > 0 && (
          <div className="mb-4">
            <h2 className="font-bold border-b border-black mb-1">SKILLS</h2>
            <p className="text-sm">{data.skills.join(", ")}</p>
          </div>
        )}

        {data.certifications.length > 0 && (
          <div className="mb-4">
            <h2 className="font-bold border-b border-black mb-1">CERTIFICATIONS</h2>
            {data.certifications.map((cert) => (
              <p key={cert.id} className="text-sm">{cert.name} - {cert.issuer} ({cert.date})</p>
            ))}
          </div>
        )}
      </div>
    );

    const renderCreative = () => (
      <div className={cn(baseStyles, "font-sans bg-gradient-to-br from-white to-purple-50")}>
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-1/3 pr-4 border-r-2 border-purple-200">
            <div className="mb-6">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                {data.personalInfo.fullName || "Your Name"}
              </h1>
            </div>

            <div className="mb-6">
              <h3 className="font-bold text-purple-700 text-sm uppercase mb-2">Contact</h3>
              <div className="space-y-1 text-xs text-gray-600">
                {data.personalInfo.email && <p>{data.personalInfo.email}</p>}
                {data.personalInfo.phone && <p>{data.personalInfo.phone}</p>}
                {data.personalInfo.location && <p>{data.personalInfo.location}</p>}
                {data.personalInfo.linkedin && <p>{data.personalInfo.linkedin}</p>}
              </div>
            </div>

            {data.skills.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bold text-purple-700 text-sm uppercase mb-2">Skills</h3>
                <div className="space-y-1">
                  {data.skills.map((skill, i) => (
                    <div key={i} className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">
                      {skill}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.certifications.length > 0 && (
              <div>
                <h3 className="font-bold text-purple-700 text-sm uppercase mb-2">Certifications</h3>
                {data.certifications.map((cert) => (
                  <div key={cert.id} className="mb-2">
                    <p className="text-xs font-medium">{cert.name}</p>
                    <p className="text-xs text-gray-500">{cert.issuer}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {data.summary && (
              <div className="mb-6">
                <h2 className="font-bold text-purple-700 text-sm uppercase mb-2">About Me</h2>
                <p className="text-sm text-gray-700">{data.summary}</p>
              </div>
            )}

            {data.workExperience.length > 0 && (
              <div className="mb-6">
                <h2 className="font-bold text-purple-700 text-sm uppercase mb-3">Experience</h2>
                {data.workExperience.map((exp) => (
                  <div key={exp.id} className="mb-4 relative pl-4 border-l-2 border-purple-200">
                    <div className="absolute left-[-5px] top-0 w-2 h-2 rounded-full bg-purple-500" />
                    <h3 className="font-semibold text-gray-900">{exp.position}</h3>
                    <p className="text-sm text-purple-600">{exp.company}</p>
                    <p className="text-xs text-gray-500">{exp.startDate} - {exp.endDate}</p>
                    <ul className="list-disc list-inside mt-1 text-sm text-gray-700">
                      {exp.achievements.filter(Boolean).map((ach, i) => <li key={i}>{ach}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {data.education.length > 0 && (
              <div>
                <h2 className="font-bold text-purple-700 text-sm uppercase mb-3">Education</h2>
                {data.education.map((edu) => (
                  <div key={edu.id} className="mb-3">
                    <h3 className="font-semibold">{edu.degree}</h3>
                    <p className="text-sm text-purple-600">{edu.institution}</p>
                    <p className="text-xs text-gray-500">{edu.field} | {edu.endDate}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );

    return (
      <div ref={ref} className="overflow-auto max-h-[800px] rounded-xl border border-border">
        <div className="scale-[0.6] origin-top-left w-[166.67%]">
          {template === "modern" && renderModern()}
          {template === "minimal" && renderMinimal()}
          {template === "ats-friendly" && renderATSFriendly()}
          {template === "creative" && renderCreative()}
        </div>
      </div>
    );
  }
);

ResumePreview.displayName = "ResumePreview";
