import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface TranscriptEntry {
  speaker: string;
  text: string;
  timestamp: string;
}

export interface SentimentPoint {
  time: string;
  engagement: number; // 0-100
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface CoachingInsight {
  strengths: string[];
  opportunities: string[];
}

export interface AnalysisResult {
  transcript: TranscriptEntry[];
  sentimentGraph: SentimentPoint[];
  coachingCard: CoachingInsight;
  summary: string;
}

export async function analyzeSalesCall(audioBase64: string, mimeType: string): Promise<AnalysisResult> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze this sales call audio. Provide a detailed diarized transcript, a sentiment/engagement graph over time, and coaching insights.
    
    1. Diarized Transcript: Identify Speaker A (Salesperson) and Speaker B (Customer).
    2. Sentiment Graph: Provide engagement levels (0-100) at regular intervals throughout the call.
    3. Coaching Card: List exactly 3 things the salesperson did well and 3 missed opportunities.
    4. Summary: A brief high-level summary of the call.
    
    Return the data in the specified JSON format.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              data: audioBase64,
              mimeType: mimeType,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          transcript: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                speaker: { type: Type.STRING },
                text: { type: Type.STRING },
                timestamp: { type: Type.STRING },
              },
              required: ["speaker", "text", "timestamp"],
            },
          },
          sentimentGraph: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                engagement: { type: Type.NUMBER },
                sentiment: { type: Type.STRING },
              },
              required: ["time", "engagement", "sentiment"],
            },
          },
          coachingCard: {
            type: Type.OBJECT,
            properties: {
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              opportunities: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["strengths", "opportunities"],
          },
          summary: { type: Type.STRING },
        },
        required: ["transcript", "sentimentGraph", "coachingCard", "summary"],
      },
    },
  });

  if (!response.text) {
    throw new Error("No response from Gemini");
  }

  return JSON.parse(response.text);
}
