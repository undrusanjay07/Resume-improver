import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { ResumeData, ImprovedResume } from "@/types/resume";

export function useResumeAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const improveResume = async (
    resumeContent: string,
    jobDescription?: string
  ): Promise<ImprovedResume | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("improve-resume", {
        body: { resumeContent, jobDescription },
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      return data as ImprovedResume;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to improve resume";
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const generateResume = async (
    resumeData: ResumeData
  ): Promise<{ polishedContent: string; summary: string } | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("generate-resume", {
        body: { resumeData },
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate resume";
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    error,
    improveResume,
    generateResume,
  };
}
