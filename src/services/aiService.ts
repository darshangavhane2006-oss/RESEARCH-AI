import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ResearchResult {
  answer: string;
  confusionScore: number;
  simplifiedExplanation: string;
  practiceQuestions: string[];
  keywords: string[];
  citations: {
    apa: string;
    mla: string;
    chicago: string;
  };
}

export async function generateResearchResponse(
  query: string,
  level: string,
  subject: string,
  format: string
): Promise<ResearchResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Research Query: ${query}\nAcademic Level: ${level}\nSubject: ${subject}\nPreferred Format: ${format}`,
    config: {
      systemInstruction: `You are a Campus Research Copilot. 
      Analyze the query and provide:
      1. A detailed academic answer.
      2. A confusion score (0-100) based on how complex or potentially confusing the topic is for the given level.
      3. A simplified explanation for a beginner.
      4. 3 practice questions to test understanding.
      5. 5 key academic keywords.
      6. Citations in APA, MLA, and Chicago formats (use realistic placeholder sources if specific ones aren't provided).
      
      Return the response in JSON format.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: { type: Type.STRING },
          confusionScore: { type: Type.NUMBER },
          simplifiedExplanation: { type: Type.STRING },
          practiceQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          citations: {
            type: Type.OBJECT,
            properties: {
              apa: { type: Type.STRING },
              mla: { type: Type.STRING },
              chicago: { type: Type.STRING },
            },
            required: ["apa", "mla", "chicago"],
          },
        },
        required: ["answer", "confusionScore", "simplifiedExplanation", "practiceQuestions", "keywords", "citations"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}
