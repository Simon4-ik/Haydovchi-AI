import { GoogleGenAI, Type } from "@google/genai";
import { UserProgress, Topic } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getAIRecommendation(progress: UserProgress): Promise<{
  recommendation: string;
  suggestedTopic: Topic;
  dailyPlan: string[];
}> {
  const prompt = `
    User Progress Data:
    - Readiness Score: ${progress.readinessScore}%
    - Weak Topics: ${progress.weakTopics.join(', ')}
    - Daily Goal Reached: ${progress.dailyGoalReached}

    Based on this data for a student preparing for the Uzbekistan driving test, provide a personalized recommendation.
    The response must be in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "You are an expert driving instructor in Uzbekistan. Provide encouraging and smart advice in Uzbek language.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          recommendation: { type: Type.STRING, description: "Encouraging advice in Uzbek" },
          suggestedTopic: { type: Type.STRING, description: "The most critical topic to study now" },
          dailyPlan: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "3 simple steps for today's study plan"
          }
        },
        required: ["recommendation", "suggestedTopic", "dailyPlan"]
      }
    }
  });

  return JSON.parse(response.text);
}
