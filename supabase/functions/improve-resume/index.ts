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
    const { resumeContent, jobDescription } = await req.json();

    if (!resumeContent) {
      return new Response(
        JSON.stringify({ error: "Resume content is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an expert resume writer and career coach. Your job is to transform resumes into powerful, achievement-driven documents that get interviews.

When improving a resume:
1. Use strong action verbs (Led, Developed, Implemented, Achieved, Increased, Reduced, etc.)
2. Quantify achievements with specific numbers, percentages, and metrics
3. Use ATS-friendly formatting and keywords
4. Maintain a clear, professional tone
5. Focus on impact and results, not just responsibilities
6. Keep content concise and impactful
7. Do NOT hallucinate or make up achievements - only improve the wording of existing content

You must respond with a valid JSON object containing:
- improvedContent: The fully rewritten resume content
- coverLetterParagraph: A tailored cover letter opening paragraph (2-3 sentences)
- suggestions: An array of 3-5 additional improvement suggestions`;

    const userPrompt = `Please improve the following resume${jobDescription ? ` for a position with this job description: "${jobDescription}"` : ""}:

---
${resumeContent}
---

Respond with a JSON object containing improvedContent, coverLetterParagraph, and suggestions.`;

    console.log("Calling Lovable AI to improve resume...");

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
          { role: "user", content: userPrompt },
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

    // Parse the JSON response
    let result;
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response as JSON:", parseError);
      // Fallback: create a structured response from the raw content
      result = {
        improvedContent: content,
        coverLetterParagraph: "Based on my experience and qualifications, I am excited to apply for this position. My background aligns well with your requirements, and I am confident I can make a meaningful contribution to your team.",
        suggestions: [
          "Consider adding more quantified achievements",
          "Include relevant keywords from the job description",
          "Keep your resume to 1-2 pages for optimal readability",
        ],
      };
    }

    console.log("Resume improved successfully");

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in improve-resume function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
