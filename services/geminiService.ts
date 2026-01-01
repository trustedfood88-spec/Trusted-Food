
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { VoiceModel, VoiceAnalysis, ArtistStyle } from "../types";
import { decode, decodeAudioData, createWavBlob } from "../utils/audio";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const analyzeVoice = async (audioBase64: string, mimeType: string): Promise<VoiceAnalysis> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: audioBase64,
              mimeType: mimeType,
            },
          },
          {
            text: `ACT AS AN EXPERT VOICE CLONING ENGINEER.
            Analyze the provided reference audio for 100% SAME-TO-SAME REPLICATION.
            
            Focus on:
            1. ENERGY SIGNATURE: Replicate the 'Trusted Extra Premium' style intensity. Is it deep, punchy, or cinematic?
            2. PHONETIC WEIGHT: How does the speaker pronounce Urdu/English blends (e.g., 'Extra Premium')?
            3. RESONANCE: Extract the chest-heavy resonance and 'broadcast' sheen.
            4. SPEED: Exact WPM and dramatic pauses.
            5. EMOTIONAL ARC: Replicate the 'Vitalizing' and 'Energizing' feeling.
            
            Return ONLY JSON mapping to the provided schema. Choose the best base engine: 'Kore' (Deep/Authority), 'Zephyr' (Clear/Versatile), 'Puck' (Energetic), 'Charon' (Deep/Smooth), or 'Fenrir' (Strong).`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          pitch: { type: Type.STRING },
          tone: { type: Type.STRING },
          pace: { type: Type.STRING },
          emotion: { type: Type.STRING },
          recommendedModel: { type: Type.STRING, enum: Object.values(VoiceModel) },
          stylePrompt: { type: Type.STRING, description: "Detailed instruction for the TTS engine to mimic this exact voice fingerprint." },
          confidence: { type: Type.NUMBER },
        },
        required: ["pitch", "tone", "pace", "emotion", "recommendedModel", "stylePrompt", "confidence"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const generateUrduVoiceover = async (
  text: string, 
  voice: VoiceModel, 
  analysis: VoiceAnalysis,
  artistStyle: ArtistStyle
): Promise<string> => {
  
  let artistDirective = "";
  if (artistStyle === ArtistStyle.COMMERCIAL_POWER) {
    artistDirective = "STRICT: ACT AS THE 'TRUSTED EXTRA PREMIUM' BRAND VOICE. Deep, extremely energetic, authoritative, and cinematic. Punch every adjective. Feel AMAZING and VITALIZED.";
  } else if (artistStyle === ArtistStyle.PAKISTANI_ENERGETIC) {
    artistDirective = "STRICT: Use high-energy Pakistani TV commercial charisma. Vibrant and fast-paced.";
  } else {
    artistDirective = `MANDATORY STYLE: ${artistStyle}.`;
  }

  // Final 100% Sync Prompt
  const fullPrompt = `
    [NEURAL CLONE PROTOCOL v5.0 - ZERO VARIANCE REQUEST]
    TARGET VOICE DNA: ${analysis.stylePrompt}
    TARGET TONALITY: ${analysis.tone}
    TARGET SPEED/PACE: ${analysis.pace}
    TARGET EMOTION: ${analysis.emotion}
    ARTIST PROFILE: ${artistDirective}
    
    PERFORM THIS URDU SCRIPT WITH 100% FIDELITY TO THE REFERENCE CLONE ABOVE. 
    IF THE SCRIPT HAS ENGLISH BRAND NAMES, PRONOUNCE THEM WITH THE SAME POWER AS THE REFERENCE.
    
    SCRIPT: ${text}
  `;
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: fullPrompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Neural link unstable. Please try again.");

  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const audioBuffer = await decodeAudioData(decode(base64Audio), audioContext, 24000, 1);
  const wavBlob = createWavBlob(audioBuffer);
  return URL.createObjectURL(wavBlob);
};
