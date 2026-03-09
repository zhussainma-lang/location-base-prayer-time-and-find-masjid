import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface MosquePlace {
  name: string;
  address: string;
  uri: string;
  rating?: number;
}

export async function fetchNearbyMosques(lat: number, lng: number): Promise<MosquePlace[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "List 5 nearby mosques or Islamic centers with their addresses and Google Maps links.",
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      },
    });

    const places: MosquePlace[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.maps) {
          places.push({
            name: chunk.maps.title || 'Mosque',
            address: '', // Address might not be directly in the chunk, but we can try to parse it from text if needed
            uri: chunk.maps.uri
          });
        }
      });
    }

    // If no chunks found, we might need to parse the text response or handle it gracefully
    // For now, we strictly follow the requirement to extract from groundingChunks
    return places;
  } catch (error) {
    console.error("Error fetching nearby mosques:", error);
    return [];
  }
}
