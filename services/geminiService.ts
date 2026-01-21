
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { SuggestedName, ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateHeroNames = async (description: string): Promise<SuggestedName[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Suggest 5 cool superhero names based on this description: "${description}". For each name, provide a very short reason why it fits.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            reason: { type: Type.STRING }
          },
          required: ["name", "reason"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    console.error("Failed to parse hero names", e);
    return [];
  }
};

export const generateRandomConcept = async (): Promise<{ name: string; description: string }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Generate a unique superhero concept. Return a name and a vivid visual description of their environment and powers.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING }
        },
        required: ["name", "description"]
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

export const generateHeroImage = async (name: string, description: string): Promise<string | undefined> => {
  // Enhanced prompt to ensure name is on the chest/belly
  const prompt = `A high-end cinematic superhero portrait of "${name}". 
  Environment: ${description}. 
  CRITICAL: The text "${name.toUpperCase()}" must be clearly and artistically integrated as a bold emblem on the hero's CHEST or BELLY armor/suit. 
  Hyper-realistic, epic cinematic lighting, intricate suit textures, Marvel movie quality, 8k resolution. 
  The hero is standing in a powerful front-facing pose so the chest logo is fully visible.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
  if (part?.inlineData) {
    return `data:image/png;base64,${part.inlineData.data}`;
  }
  return undefined;
};

export const editHeroImage = async (base64Image: string, editPrompt: string): Promise<string | undefined> => {
  const mimeType = base64Image.split(';')[0].split(':')[1];
  const data = base64Image.split(',')[1];

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: data,
            mimeType: mimeType,
          },
        },
        {
          text: `Modify this superhero. Instructions: ${editPrompt}. Ensure any character names on the suit remain intact and legible if possible.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
  if (part?.inlineData) {
    return `data:image/png;base64,${part.inlineData.data}`;
  }
  return undefined;
};

export const getSupportResponse = async (history: ChatMessage[]): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: history.map(h => ({ role: h.role, parts: [{ text: h.text }] })),
    config: {
      systemInstruction: "You are heroforgeSupport, a friendly and heroic AI assistant for the HeroForge AI app. You help users with bugs, collect feedback on the hero generator, and explain app mechanics. Be encouraging and stay in character as a helpful support tech in a superhero universe."
    }
  });
  return response.text || "I'm having some trouble connecting to the hero database. Please try again later!";
};
