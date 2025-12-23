import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Simple PDF text extraction - extracts text between stream/endstream and decodes
function extractTextFromPDF(buffer: Uint8Array): string {
  const decoder = new TextDecoder("utf-8", { fatal: false });
  const content = decoder.decode(buffer);
  
  const textParts: string[] = [];
  
  // Method 1: Look for text in parentheses (PDF text objects)
  const textInParens = content.match(/\(([^)]+)\)/g);
  if (textInParens) {
    for (const match of textInParens) {
      const text = match.slice(1, -1);
      // Filter out binary garbage - keep only printable ASCII and common chars
      if (text.length > 2 && /^[\x20-\x7E\s]+$/.test(text)) {
        textParts.push(text);
      }
    }
  }

  // Method 2: Look for BT...ET blocks (text blocks in PDF)
  const btEtBlocks = content.match(/BT[\s\S]*?ET/g);
  if (btEtBlocks) {
    for (const block of btEtBlocks) {
      // Extract Tj and TJ operators (text showing operators)
      const tjMatches = block.match(/\(([^)]+)\)\s*Tj/g);
      if (tjMatches) {
        for (const tj of tjMatches) {
          const text = tj.match(/\(([^)]+)\)/)?.[1] || "";
          if (text.length > 1 && /^[\x20-\x7E\s]+$/.test(text)) {
            textParts.push(text);
          }
        }
      }
      
      // TJ arrays
      const tjArrays = block.match(/\[(.*?)\]\s*TJ/g);
      if (tjArrays) {
        for (const arr of tjArrays) {
          const texts = arr.match(/\(([^)]+)\)/g);
          if (texts) {
            for (const t of texts) {
              const text = t.slice(1, -1);
              if (text.length > 0 && /^[\x20-\x7E\s]+$/.test(text)) {
                textParts.push(text);
              }
            }
          }
        }
      }
    }
  }

  // Method 3: Look for readable text patterns directly in the content
  const readableLines = content.split('\n').filter(line => {
    // Look for lines that appear to be resume content
    const cleaned = line.trim();
    if (cleaned.length < 5 || cleaned.length > 500) return false;
    // Must be mostly printable characters
    const printableRatio = (cleaned.match(/[\x20-\x7E]/g)?.length || 0) / cleaned.length;
    return printableRatio > 0.9;
  });
  
  if (readableLines.length > textParts.length) {
    return cleanAndNormalizeText(readableLines.join(' '));
  }

  if (textParts.length > 0) {
    return cleanAndNormalizeText(textParts.join(' '));
  }

  return "";
}

// DOCX is a ZIP file with XML content
async function extractTextFromDOCX(buffer: Uint8Array): Promise<string> {
  try {
    // DOCX files are ZIP archives - we need to find the document.xml content
    const decoder = new TextDecoder("utf-8", { fatal: false });
    const content = decoder.decode(buffer);
    
    // Look for XML text content patterns
    const textParts: string[] = [];
    
    // Match <w:t> tags which contain text in DOCX XML
    const wtMatches = content.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
    if (wtMatches) {
      for (const match of wtMatches) {
        const text = match.replace(/<w:t[^>]*>/, '').replace(/<\/w:t>/, '');
        if (text.trim()) {
          textParts.push(text);
        }
      }
    }
    
    // Also try matching general text between XML tags
    const generalTextMatches = content.match(/>([^<]{2,})</g);
    if (generalTextMatches && textParts.length === 0) {
      for (const match of generalTextMatches) {
        const text = match.slice(1, -1).trim();
        // Filter out XML-like content and keep readable text
        if (text.length > 2 && 
            !text.includes('=') && 
            !text.startsWith('xml') &&
            /^[\x20-\x7E\s]+$/.test(text)) {
          textParts.push(text);
        }
      }
    }

    if (textParts.length > 0) {
      return cleanAndNormalizeText(textParts.join(' '));
    }
    
    return "";
  } catch (error) {
    console.error("DOCX parsing error:", error);
    return "";
  }
}

function cleanAndNormalizeText(text: string): string {
  // Use string methods instead of regex for problematic characters
  let cleaned = text
    // Decode common PDF escape sequences
    .split('\\n').join('\n')
    .split('\\r').join('')
    .split('\\t').join('\t')
    .split('\\(').join('(')
    .split('\\)').join(')')
    .split('\\\\').join('\\');
  
  // Remove non-printable characters except newlines and tabs
  cleaned = cleaned.replace(/[^\x20-\x7E\n\t]/g, ' ');
  
  // Normalize multiple spaces
  cleaned = cleaned.replace(/[ \t]+/g, ' ');
  
  // Normalize multiple newlines
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  
  // Clean up lines
  return cleaned
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join('\n')
    .trim();
}

function detectResumeStructure(text: string): boolean {
  // Check if the extracted text looks like a resume
  const resumeKeywords = [
    /experience/i,
    /education/i,
    /skills/i,
    /work\s*history/i,
    /employment/i,
    /projects/i,
    /certifications?/i,
    /summary/i,
    /objective/i,
    /qualifications/i,
    /professional/i,
    /email/i,
    /phone/i,
    /linkedin/i,
    /github/i,
    /university/i,
    /bachelor|master|degree/i,
  ];
  
  let matchCount = 0;
  for (const keyword of resumeKeywords) {
    if (keyword.test(text)) {
      matchCount++;
    }
  }
  
  // If at least 3 resume-related keywords are found, it's likely a resume
  return matchCount >= 3;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    
    if (!contentType.includes("multipart/form-data")) {
      return new Response(
        JSON.stringify({ error: "Request must be multipart/form-data" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return new Response(
        JSON.stringify({ error: "No file provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Processing file: ${file.name}, type: ${file.type}, size: ${file.size}`);

    const fileName = file.name.toLowerCase();
    const buffer = new Uint8Array(await file.arrayBuffer());
    
    let extractedText = "";
    let fileType = "";

    // Detect file type
    if (fileName.endsWith(".pdf") || file.type === "application/pdf") {
      fileType = "pdf";
      console.log("Extracting text from PDF...");
      extractedText = extractTextFromPDF(buffer);
    } else if (
      fileName.endsWith(".docx") || 
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      fileType = "docx";
      console.log("Extracting text from DOCX...");
      extractedText = await extractTextFromDOCX(buffer);
    } else if (fileName.endsWith(".txt") || file.type === "text/plain") {
      fileType = "txt";
      console.log("Reading plain text file...");
      extractedText = new TextDecoder().decode(buffer);
    } else {
      return new Response(
        JSON.stringify({ error: "Unsupported file type. Please upload a PDF, DOCX, or TXT file." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Clean and normalize the extracted text
    extractedText = cleanAndNormalizeText(extractedText);

    console.log(`Extracted ${extractedText.length} characters from ${fileType}`);

    // Validate extraction
    if (!extractedText || extractedText.length < 50) {
      console.log("Extraction failed or too short, attempting fallback...");
      
      // Fallback: try to read any readable content
      const decoder = new TextDecoder("utf-8", { fatal: false });
      const rawContent = decoder.decode(buffer);
      
      // Extract any readable sentences
      const sentences = rawContent.match(/[A-Z][^.!?]*[.!?]/g);
      if (sentences && sentences.length > 5) {
        extractedText = cleanAndNormalizeText(sentences.join(' '));
      }
    }

    if (!extractedText || extractedText.length < 50) {
      return new Response(
        JSON.stringify({ 
          error: "Could not extract readable text from the file. The file may be image-based or encrypted. Please paste your resume text directly.",
          extractedText: "",
          success: false
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if it looks like a resume
    const looksLikeResume = detectResumeStructure(extractedText);
    
    console.log(`Text extraction successful. Looks like resume: ${looksLikeResume}`);

    return new Response(
      JSON.stringify({ 
        extractedText,
        success: true,
        fileType,
        looksLikeResume,
        characterCount: extractedText.length
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in parse-resume function:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Failed to parse resume",
        success: false
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
