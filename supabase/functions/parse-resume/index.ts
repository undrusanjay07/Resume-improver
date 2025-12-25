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
      if (text.length > 2 && /^[\x20-\x7E\s]+$/.test(text)) {
        textParts.push(text);
      }
    }
  }

  // Method 2: Look for BT...ET blocks (text blocks in PDF)
  const btEtBlocks = content.match(/BT[\s\S]*?ET/g);
  if (btEtBlocks) {
    for (const block of btEtBlocks) {
      const tjMatches = block.match(/\(([^)]+)\)\s*Tj/g);
      if (tjMatches) {
        for (const tj of tjMatches) {
          const text = tj.match(/\(([^)]+)\)/)?.[1] || "";
          if (text.length > 1 && /^[\x20-\x7E\s]+$/.test(text)) {
            textParts.push(text);
          }
        }
      }
      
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
    const cleaned = line.trim();
    if (cleaned.length < 5 || cleaned.length > 500) return false;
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
    const decoder = new TextDecoder("utf-8", { fatal: false });
    const content = decoder.decode(buffer);
    
    const textParts: string[] = [];
    
    const wtMatches = content.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
    if (wtMatches) {
      for (const match of wtMatches) {
        const text = match.replace(/<w:t[^>]*>/, '').replace(/<\/w:t>/, '');
        if (text.trim()) {
          textParts.push(text);
        }
      }
    }
    
    const generalTextMatches = content.match(/>([^<]{2,})</g);
    if (generalTextMatches && textParts.length === 0) {
      for (const match of generalTextMatches) {
        const text = match.slice(1, -1).trim();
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

// OCR using Lovable AI Vision model for image-based PDFs
async function extractTextWithOCR(buffer: Uint8Array, fileName: string): Promise<string> {
  console.log("Attempting OCR extraction using AI vision model...");
  
  try {
    // Convert buffer to base64
    const base64 = btoa(String.fromCharCode(...buffer));
    const mimeType = fileName.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/png';
    const dataUrl = `data:${mimeType};base64,${base64}`;
    
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `You are an OCR system. Extract ALL text from this resume document image/PDF. 
                
Preserve the structure as much as possible:
- Keep section headers (like EXPERIENCE, EDUCATION, SKILLS)
- Keep bullet points as separate lines
- Keep contact information together
- Preserve dates and locations

Return ONLY the extracted text content, nothing else. No commentary, no formatting instructions - just the raw text from the resume.`
              },
              {
                type: "image_url",
                image_url: {
                  url: dataUrl
                }
              }
            ]
          }
        ],
        max_tokens: 4000
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OCR API error:", response.status, errorText);
      return "";
    }

    const data = await response.json();
    const extractedText = data.choices?.[0]?.message?.content || "";
    
    console.log(`OCR extracted ${extractedText.length} characters`);
    return cleanAndNormalizeText(extractedText);
  } catch (error) {
    console.error("OCR extraction error:", error);
    return "";
  }
}

function cleanAndNormalizeText(text: string): string {
  let cleaned = text
    .split('\\n').join('\n')
    .split('\\r').join('')
    .split('\\t').join('\t')
    .split('\\(').join('(')
    .split('\\)').join(')')
    .split('\\\\').join('\\');
  
  cleaned = cleaned.replace(/[^\x20-\x7E\n\t]/g, ' ');
  cleaned = cleaned.replace(/[ \t]+/g, ' ');
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  
  return cleaned
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join('\n')
    .trim();
}

function detectResumeStructure(text: string): boolean {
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
    let usedOCR = false;

    // Detect file type
    if (fileName.endsWith(".pdf") || file.type === "application/pdf") {
      fileType = "pdf";
      console.log("Extracting text from PDF...");
      extractedText = extractTextFromPDF(buffer);
      
      // If text extraction failed or yielded minimal content, try OCR
      if (!extractedText || extractedText.length < 100 || !detectResumeStructure(extractedText)) {
        console.log("Text extraction insufficient, attempting OCR...");
        const ocrText = await extractTextWithOCR(buffer, file.name);
        if (ocrText && ocrText.length > extractedText.length) {
          extractedText = ocrText;
          usedOCR = true;
          console.log("OCR extraction successful");
        }
      }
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

    console.log(`Extracted ${extractedText.length} characters from ${fileType}${usedOCR ? ' (via OCR)' : ''}`);

    // Validate extraction
    if (!extractedText || extractedText.length < 50) {
      console.log("Extraction failed or too short, attempting fallback...");
      
      const decoder = new TextDecoder("utf-8", { fatal: false });
      const rawContent = decoder.decode(buffer);
      
      const sentences = rawContent.match(/[A-Z][^.!?]*[.!?]/g);
      if (sentences && sentences.length > 5) {
        extractedText = cleanAndNormalizeText(sentences.join(' '));
      }
    }

    if (!extractedText || extractedText.length < 50) {
      return new Response(
        JSON.stringify({ 
          error: "Could not extract readable text from the file. The file may be corrupted or in an unsupported format. Please paste your resume text directly.",
          extractedText: "",
          success: false
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const looksLikeResume = detectResumeStructure(extractedText);
    
    console.log(`Text extraction successful. Looks like resume: ${looksLikeResume}, Used OCR: ${usedOCR}`);

    return new Response(
      JSON.stringify({ 
        extractedText,
        success: true,
        fileType,
        looksLikeResume,
        usedOCR,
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