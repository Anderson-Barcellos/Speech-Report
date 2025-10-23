
import { GoogleGenAI } from "@google/genai";

export async function testApiKey(apiKey: string): Promise<boolean> {
  if (!apiKey) return false;
  try {
    const ai = new GoogleGenAI({ apiKey });
    await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: 'test',
        config: { maxOutputTokens: 1 }
    });
    return true;
  } catch (error) {
    console.error("API Key test failed:", error);
    return false;
  }
}

export async function* generateReportStream(apiKey: string, prompt: string) {
  try {
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContentStream({
        model: 'gemini-2.5-pro',
        contents: prompt
    });

    for await (const chunk of result) {
      yield chunk.text;
    }
  } catch (error) {
    console.error("Error generating report stream:", error);
    if (error instanceof Error) {
        throw new Error(`Gemini API Error: ${error.message}`);
    }
    throw new Error("An unknown error occurred while communicating with the Gemini API.");
  }
}
