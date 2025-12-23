import { useState, useCallback } from "react";
import { Upload, FileText, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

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
    
    if (fileType === "text/plain" || file.name.endsWith('.txt')) {
      return await file.text();
    }
    
    // For PDF and DOCX, we'll send to backend for parsing
    // For now, let's read as text if possible or prompt user
    try {
      const text = await file.text();
      if (text && text.trim().length > 0) {
        return text;
      }
    } catch {
      // File is binary
    }

    // Return a placeholder - in production, this would go to a parsing service
    toast({
      title: "File format note",
      description: "For best results with PDF/DOCX, please paste your resume text directly or upload a .txt file.",
    });
    
    return `[Content from ${file.name} - Please paste your resume text in the text area below for best results]`;
  };

  const processFile = async (selectedFile: File) => {
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    if (!validTypes.includes(selectedFile.type) && 
        !selectedFile.name.endsWith('.pdf') && 
        !selectedFile.name.endsWith('.docx') &&
        !selectedFile.name.endsWith('.txt')) {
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
      onFileContent(content, selectedFile.name);
    } catch (error) {
      toast({
        title: "Error reading file",
        description: "Could not read the file. Please try again.",
        variant: "destructive",
      });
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
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <Upload className="h-7 w-7 text-primary" />
            </div>
          )}
          <div>
            <p className="font-medium text-foreground">
              {extracting ? "Extracting content..." : "Drop your resume here"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              or click to browse (PDF, DOCX, TXT)
            </p>
          </div>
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
            disabled={isLoading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
