import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface WordDetails {
  description: string;
  example: string;
  phonetic: string;
}

export const geminiService = {
  async generateWordDetails(englishWord: string): Promise<WordDetails> {
    const prompt = `Generate details for the English word: "${englishWord}". 
    Provide:
    1. A clear, simple description/definition.
    2. A natural example sentence using the word.
    3. An American English phonetic reading (e.g., for "apple" it should be "a - pl" or "ap-uhl").
    
    Return the response in JSON format.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            example: { type: Type.STRING },
            phonetic: { type: Type.STRING },
          },
          required: ["description", "example", "phonetic"],
        },
      },
    });

    try {
      return JSON.parse(response.text);
    } catch (error) {
      console.error("Failed to parse Gemini response:", error);
      throw new Error("Failed to generate word details");
    }
  }
};
