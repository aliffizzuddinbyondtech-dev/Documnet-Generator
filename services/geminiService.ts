
import { GoogleGenAI } from "@google/genai";
import { AIAction } from "../types";

export const processAIAssistance = async (
  action: AIAction, 
  text: string, 
  tone: string = "professional"
): Promise<string> => {
  // Fixed: Use process.env.API_KEY directly as per SDK guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompts: Record<AIAction, string> = {
    summarize: `Summarize the following text concisely while keeping key information: \n\n${text}`,
    elaborate: `Elaborate on the following text to make it more detailed and informative, maintaining a ${tone} tone: \n\n${text}`,
    fix_grammar: `Fix all grammar, spelling, and punctuation errors in the following text. Only return the corrected text: \n\n${text}`,
    change_tone: `Rewrite the following text to have a ${tone} tone: \n\n${text}`,
    translate: `Translate the following text to English (if it's not already) or provide an improved version if it is: \n\n${text}`
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompts[action],
      config: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        // Removed maxOutputTokens to follow the recommendation of avoiding it if not required to prevent blocking due to thinkingBudget
      },
    });

    // Fixed: response.text is a property, not a method
    return response.text || "No suggestion generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("Failed to reach AI assistant. Please try again later.");
  }
};
