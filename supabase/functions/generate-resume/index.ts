import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { resumeData } = await req.json();

    if (!resumeData) {
      return new Response(
        JSON.stringify({ error: "Resume data is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an expert resume writer. Your job is to take raw resume data and polish it into professional, impactful content.

Guidelines:
1. Transform casual descriptions into professional language
2. Use strong action verbs (Led, Developed, Implemented, etc.)
3. Add quantification where possible (estimate reasonable numbers if specifics aren't provided)
4. Make achievements impactful and results-oriented
5. Keep content concise and ATS-friendly
6. Write in first person without using "I"

Respond with a JSON object containing:
- summary: A professional 2-3 sentence career summary
- polishedContent: Key improvements you made to the content`;

    // Build a text representation of the resume data
    const resumeText = `
Name: ${resumeData.personalInfo?.fullName || "Not provided"}
Current Summary: ${resumeData.summary || "No summary provided"}

Work Experience:
${resumeData.workExperience?.map((exp: any) => `
- ${exp.position} at ${exp.company} (${exp.startDate} - ${exp.endDate})
  Description: ${exp.description}
  Achievements: ${exp.achievements?.filter(Boolean).join(", ") || "None listed"}
`).join("") || "No work experience listed"}

Education:
${resumeData.education?.map((edu: any) => `
- ${edu.degree} in ${edu.field} from ${edu.institution} (${edu.startDate} - ${edu.endDate})
`).join("") || "No education listed"}

Skills: ${resumeData.skills?.join(", ") || "No skills listed"}

Projects:
${resumeData.projects?.map((proj: any) => `
- ${proj.name}: ${proj.description}
  Technologies: ${proj.technologies?.join(", ")}
`).join("") || "No projects listed"}
`;

    console.log("Calling Lovable AI to polish resume...");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Please polish this resume data and create a professional summary:\n${resumeText}` },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI usage limit reached. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No response from AI");
    }

    console.log("AI response received, parsing...");

    let result;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      // Create a fallback summary based on the data
      const name = resumeData.personalInfo?.fullName || "Professional";
      const experience = resumeData.workExperience?.[0];
      const skills = resumeData.skills?.slice(0, 3).join(", ") || "various technologies";
      
      result = {
        summary: `Results-driven professional with expertise in ${skills}. ${experience ? `Currently serving as ${experience.position} at ${experience.company}, ` : ""}bringing a track record of delivering impactful solutions and driving measurable outcomes.`,
        polishedContent: "Resume content has been structured for optimal presentation.",
      };
    }

    console.log("Resume polished successfully");

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in generate-resume function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
