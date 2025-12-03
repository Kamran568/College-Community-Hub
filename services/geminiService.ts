import { GoogleGenAI, Type } from "@google/genai";
import { IdAnalysisResult } from "../types";

const apiKey = process.env.API_KEY || ''; // In a real app, ensure this is handled securely
const ai = new GoogleGenAI({ apiKey });

/**
 * Analyzes a College ID card image to verify legitimacy and extract details.
 */
export const analyzeIdCard = async (base64Image: string): Promise<IdAnalysisResult> => {
  if (!apiKey) {
    console.warn("No API Key provided. Returning mock analysis.");
    return {
      isValidLooking: true,
      extractedName: "Mock Student",
      extractedUsn: "1SK20CS001",
      confidenceScore: 85,
      reasoning: "API Key missing. Mocking success response."
    };
  }

  try {
    // Remove header if present (data:image/jpeg;base64,)
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64
            }
          },
          {
            text: "Analyze this image. Is it a valid college ID card? Extract the name and USN (University Seat Number) if visible. Provide a confidence score (0-100) on whether this looks like a genuine ID card."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isValidLooking: { type: Type.BOOLEAN },
            extractedName: { type: Type.STRING },
            extractedUsn: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          },
          required: ["isValidLooking", "confidenceScore", "reasoning"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as IdAnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback for safety
    return {
      isValidLooking: false,
      confidenceScore: 0,
      reasoning: "AI Analysis failed due to network or key error."
    };
  }
};

/**
 * Generates a helpful tip or post improvement suggestion.
 */
export const improvePostContent = async (content: string): Promise<string> => {
   if (!apiKey) return "Please add an API key to use AI features.";

   try {
     const response = await ai.models.generateContent({
       model: "gemini-2.5-flash",
       contents: `Rewrite the following post content to be more engaging and clear for a college community board. Keep it concise. Content: "${content}"`
     });
     return response.text || content;
   } catch (e) {
     return content;
   }
}