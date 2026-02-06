
import { GoogleGenAI, Type } from "@google/genai";
import { PasswordOptions, PasswordResult } from "../types";

export const generateMnemonicPassword = async (
  sentence: string,
  options: PasswordOptions
): Promise<PasswordResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Transform the following sentence into a highly secure, memorable mnemonic password.
    Sentence: "${sentence}"
    
    Constraints:
    - Include Text: ${options.includeText}
    - Include Numbers: ${options.includeNumbers}
    - Include Symbols/Characters: ${options.includeSymbols}
    - Ensure Uppercase variation: ${options.uppercase}
    - Max Length approximately: ${options.maxLength}
    
    Rules:
    1. Use the first letters of words, phonetics, or logical substitutions.
    2. Example: "I love to eat 2 apples" -> "Il2E@pp!"
    3. Make it futuristic and secure but memorable for the user.
    4. Provide a security audit with scores from 0-100 for entropy, unpredictability, and patternResistance.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          password: { type: Type.STRING },
          mnemonic: { type: Type.STRING, description: 'The original sentence or a refined version for memory' },
          strength: { type: Type.STRING, enum: ['weak', 'medium', 'strong', 'legendary'] },
          explanation: { type: Type.STRING, description: 'Briefly explain how the password was derived' },
          audit: {
            type: Type.OBJECT,
            properties: {
              entropy: { type: Type.NUMBER },
              unpredictability: { type: Type.NUMBER },
              patternResistance: { type: Type.NUMBER }
            },
            required: ['entropy', 'unpredictability', 'patternResistance']
          }
        },
        required: ['password', 'mnemonic', 'strength', 'explanation', 'audit']
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '{}');
    return data as PasswordResult;
  } catch (e) {
    throw new Error("Failed to parse AI response. Please try again.");
  }
};

export const generateRandomSentence = async (): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Generate a short, cool, futuristic or sci-fi themed sentence (under 10 words) that can be used for a mnemonic password.",
    config: {
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                sentence: { type: Type.STRING }
            },
            required: ['sentence']
        }
    }
  });
  
  const data = JSON.parse(response.text || '{"sentence": "The neon stars glow above the binary sea"}');
  return data.sentence;
};
