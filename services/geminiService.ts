
import { GoogleGenAI } from "@google/genai";
import type { AlertCondition } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a fallback for development and will be shown in the UI.
  // In a real production environment, the API_KEY should be securely set.
  console.warn("Gemini API key not found. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const getMarketAnalysis = async (ticker: string, price: number, condition: AlertCondition, priceDecimals: number, timeframe: string): Promise<string> => {
  if (!API_KEY) {
    return "AI analysis is unavailable. Please configure the API key.";
  }
  
  const prompt = `The asset ${ticker} just had a ${timeframe} candle close at $${price.toFixed(priceDecimals)}, triggering an alert for closing ${condition} a key price level. Provide a very brief, one-sentence potential reason for this price action, suitable for a trader. Be concise and speculative.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.8,
        maxOutputTokens: 50,
        thinkingConfig: { thinkingBudget: 0 }
      },
    });

    if (response.text) {
      return response.text.trim();
    }
    return "No analysis available from the model.";
  } catch (error) {
    console.error("Gemini API call failed:", error);
    return "Failed to generate AI analysis due to an API error.";
  }
};
