import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function moderateContent(text: string): Promise<{ isAllowed: boolean; reason?: string }> {
  if (!text || !text.trim()) {
    return { isAllowed: true };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an automated content moderation bot for a fashion network platform.
Analyze the following text and determine if it violates community guidelines (hate speech, severe profanity, illegal content, spam).

Respond in JSON format with exactly these two fields:
{
  "isAllowed": boolean,
  "reason": "string explaining why it is blocked, or empty if allowed"
}

Text to analyze: """
${text}
"""`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const resultText = response.text || "{}";
    const result = JSON.parse(resultText);
    return {
      isAllowed: result.isAllowed !== false,
      reason: result.reason || "",
    };
  } catch (err) {
    console.error("Moderation error:", err);
    // Be permissive if the moderation service fails
    return { isAllowed: true };
  }
}
