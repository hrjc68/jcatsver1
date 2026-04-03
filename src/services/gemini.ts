import { GoogleGenAI, Type } from "@google/genai";
import { ExtractionResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function extractCandidateInfo(
  text: string, 
  jobPosition: string, 
  fileData?: { data: string; mimeType: string },
  url?: string
): Promise<ExtractionResult> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API Key is missing. Please check your environment variables.");
  }

  const parts: any[] = [
    {
      text: `Extract candidate information from the following CV content. 
      Also, calculate a "matchScore" (0-100) based on how well the candidate's skills and experience match the target job position: "${jobPosition}".
      
      IMPORTANT: Provide a concise "evaluation" (max 3-4 sentences) in Vietnamese summarizing the candidate's core competencies, strengths, and relevant experience for this role.
      
      Identify the candidate's "location" (Khu vực ứng tuyển) as "Hà Nội", "TP. HCM", or "Khác" based on their address or most recent work location.
      
      If a field is not found, provide a reasonable default (empty string for text, 0 for numbers, empty array for skills).`
    }
  ];

  if (fileData) {
    parts.push({
      inlineData: {
        data: fileData.data,
        mimeType: fileData.mimeType
      }
    });
  }

  if (url) {
    parts.push({ text: `CV URL: ${url}` });
  }

  if (text && !fileData && !url) {
    parts.push({ text: `CV Text:\n${text}` });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts },
    config: {
      tools: url ? [{ urlContext: {} }] : undefined,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fullName: { type: Type.STRING },
          email: { type: Type.STRING },
          phone: { type: Type.STRING },
          yearsOfExperience: { type: Type.NUMBER },
          skills: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          education: { type: Type.STRING },
          matchScore: { type: Type.NUMBER, description: "Score from 0 to 100" },
          evaluation: { type: Type.STRING, description: "Concise evaluation in Vietnamese" },
          location: { type: Type.STRING, description: "Khu vực ứng tuyển (Hà Nội, TP. HCM, hoặc Khác)" }
        },
        required: ["fullName", "email", "phone", "yearsOfExperience", "skills", "education", "matchScore", "evaluation", "location"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as ExtractionResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Could not extract information from CV.");
  }
}
