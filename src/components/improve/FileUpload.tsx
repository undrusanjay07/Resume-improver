import { useState, useCallback } from "react";
import { Upload, FileText, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface FileUploadProps {
  onFileContent: (content: string, fileName: string) => void;
  isLoading?: boolean;
}

export function FileUpload({ onFileContent, isLoading }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const { toast } = useToast();

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  }, []);

  const extractTextFromFile = async (file: File): Promise<string> => {
    const fileType = file.type;
    const fileName = file.name.toLowerCase();
    
    // For plain text files, read directly
    if (fileType === "text/plain" || fileName.endsWith('.txt')) {
      return await file.text();
    }
    
    // For PDF and DOCX, send to backend for parsing
    if (
      fileType === "application/pdf" || 
      fileName.endsWith('.pdf') ||
      fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileName.endsWith('.docx')
    ) {
      console.log("Sending file to parse-resume function...");
      
      const formData = new FormData();
      formData.append("file", file);
      
      // Call the parse-resume edge function
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/parse-resume`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: formData,
        }
      );
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to parse file: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || "Failed to extract text from file");
      }
      
      if (!result.extractedText || result.extractedText.length < 50) {
        throw new Error("Could not extract enough readable text. Please paste your resume text directly.");
      }
      
      // Show a warning if the content doesn't look like a resume
      if (!result.looksLikeResume) {
        toast({
          title: "Content extracted",
          description: "The extracted text may not be a complete resume. Please review and edit if needed.",
        });
      }
      
      console.log(`Successfully extracted ${result.characterCount} characters from ${result.fileType}`);
      return result.extractedText;
    }

    throw new Error("Unsupported file type");
  };

  const processFile = async (selectedFile: File) => {
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    const fileName = selectedFile.name.toLowerCase();
    const isValidExtension = fileName.endsWith('.pdf') || 
                             fileName.endsWith('.docx') || 
                             fileName.endsWith('.txt');

    if (!validTypes.includes(selectedFile.type) && !isValidExtension) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF, DOCX, or TXT file.",
        variant: "destructive",
      });
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload a file smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);
    setExtracting(true);

    try {
      const content = await extractTextFromFile(selectedFile);
      
      if (content && content.trim().length > 0) {
        onFileContent(content, selectedFile.name);
        toast({
          title: "Resume uploaded successfully",
          description: `Extracted ${content.length} characters from ${selectedFile.name}`,
        });
      } else {
        throw new Error("No content extracted from file");
      }
    } catch (error) {
      console.error("Error extracting text:", error);
      toast({
        title: "Error reading file",
        description: error instanceof Error ? error.message : "Could not read the file. Please paste your resume text directly.",
        variant: "destructive",
      });
      // Clear the file on error
      setFile(null);
    } finally {
      setExtracting(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      processFile(droppedFile);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const removeFile = () => {
    setFile(null);
    onFileContent("", "");
  };

  return (
    <div className="space-y-4">
      <div
        className={cn(
          "relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 text-center",
          isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
          (isLoading || extracting) && "opacity-50 pointer-events-none"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isLoading || extracting}
        />

        <div className="flex flex-col items-center gap-3">
          {extracting ? (
            <>
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
              <div>
                <p className="font-medium text-foreground">
                  Extracting content...
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Parsing your resume file
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <Upload className="h-7 w-7 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  Drop your resume here
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  or click to browse (PDF, DOCX, TXT)
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {file && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-medium text-foreground">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={removeFile}
            disabled={isLoading || extracting}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
