import { GoogleGenAI, Type } from "@google/genai";
import { UserProgress } from "../types";

let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set. Add it to .env.local and restart the dev server.");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

export async function getAIRecommendation(progress: UserProgress): Promise<{
  recommendation: string;
  dailyPlan: string[];
}> {
  const prompt = `
    User Progress Data:
    - Readiness Score: ${progress.readinessScore}%
    - Daily Goal Reached: ${progress.dailyGoalReached}

    Based on this data for a student preparing for the Uzbekistan driving test, provide a personalized recommendation.
    The response must be in JSON format.
  `;

  const response = await getAi().models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "You are an expert driving instructor in Uzbekistan. Provide encouraging and smart advice in Uzbek language.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          recommendation: { type: Type.STRING, description: "Encouraging advice in Uzbek" },
          dailyPlan: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "3 simple steps for today's study plan"
          }
        },
        required: ["recommendation", "dailyPlan"]
      }
    }
  });

  return JSON.parse(response.text);
}
