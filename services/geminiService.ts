import { GoogleGenAI, GenerateContentResponse, Modality, Type } from "@google/genai";
import { GeoLocation, Supplier, AIChatMessage } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        resolve('');
      }
    };
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const supplierSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            id: { type: Type.STRING, description: 'A unique identifier for the supplier.' },
            name: { type: Type.STRING },
            serviceType: { type: Type.STRING, description: 'e.g., DJ, Catering, Venue, Lighting' },
            location: { type: Type.STRING, description: 'City and country, e.g., Berlin, Germany' },
            summary: { type: Type.STRING, description: 'A brief, one-sentence summary of the supplier.' },
            imageUrl: { type: Type.STRING, description: 'A URL to a relevant, high-quality image for the supplier card. Can be a stock photo.' },
            details: {
                type: Type.OBJECT,
                properties: {
                    description: { type: Type.STRING, description: 'A detailed description of the services offered.' },
                    images: { 
                        type: Type.ARRAY, 
                        items: { type: Type.STRING },
                        description: 'An array of URLs to additional images for a gallery. Can be stock photos.'
                    },
                    specifications: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING, description: 'Specification name, e.g., Capacity, Equipment, Price Range' },
                                value: { type: Type.STRING, description: 'Specification value, e.g., 500 people, Pioneer CDJ-3000, $2000-$5000' }
                            },
                            required: ['name', 'value']
                        },
                        description: 'A list of key features or specifications.'
                    }
                },
                required: ['description', 'images', 'specifications']
            }
        },
        required: ['id', 'name', 'serviceType', 'location', 'summary', 'imageUrl', 'details']
    }
};

export const findSuppliers = async (query: string, location: GeoLocation | null): Promise<Supplier[]> => {
    let fullPrompt = `Find a list of potential suppliers for a music event based on the following query: "${query}".`;
    if (location) {
        fullPrompt += ` The event is located near latitude ${location.latitude} and longitude ${location.longitude}. Prioritize suppliers in that area.`;
    }
    fullPrompt += "\n\nGenerate a fictional but realistic list of 5 suppliers. Ensure the image URLs are from a placeholder service like 'https://picsum.photos/seed/{some_random_seed}/800/600'.";

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: fullPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: supplierSchema
        },
    });
    
    try {
        const jsonText = response.text.trim();
        const suppliers = JSON.parse(jsonText);
        return Array.isArray(suppliers) ? suppliers : [];
    } catch (e) {
        console.error("Failed to parse JSON response from Gemini:", response.text, e);
        return [];
    }
};


export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio,
        },
    });

    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
};

export const analyzeImage = async (prompt: string, image: File): Promise<GenerateContentResponse> => {
    const imagePart = await fileToGenerativePart(image);
    return await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: prompt }, imagePart] },
    });
};

export const complexQuery = async (prompt: string): Promise<GenerateContentResponse> => {
    return await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: prompt,
        config: {
             thinkingConfig: { thinkingBudget: 32768 } 
        },
    });
};

export const askChatbot = async (history: AIChatMessage[]): Promise<string> => {
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: 'You are a helpful assistant for music event promoters. Your name is Event Manager Pro AI. You are an expert in logistics, marketing, contract negotiation, and talent booking for music events. Provide concise, actionable advice.',
        },
        history: history.map(msg => ({
            role: msg.role,
            parts: [{ text: msg.text }]
        }))
    });
    const lastMessage = history[history.length - 1];
    const response = await chat.sendMessage({ message: lastMessage.text });
    return response.text;
};

// --- TTS Audio Helpers ---
const decode = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

const decodeAudioData = async (
  data: Uint8Array,
  ctx: AudioContext,
): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length;
  const buffer = ctx.createBuffer(1, frameCount, 24000);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}

let audioContext: AudioContext | null = null;

export const textToSpeech = async (text: string): Promise<void> => {
    if (!audioContext) {
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
          },
        },
      });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
        const audioBuffer = await decodeAudioData(decode(base64Audio), audioContext);
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start();
    } else {
        throw new Error("No audio data received from API.");
    }
};