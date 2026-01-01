
export enum VoiceModel {
  KORE = 'Kore',
  PUCK = 'Puck',
  CHARON = 'Charon',
  FENRIR = 'Fenrir',
  ZEPHYR = 'Zephyr'
}

export enum ArtistStyle {
  NONE = 'None',
  PAKISTANI_ENERGETIC = 'Pakistani Energetic Pro',
  COMMERCIAL_POWER = 'Trusted Premium Power (High Energy)',
  PAKISTANI_NARRATOR = 'Pakistani Soft Narrator',
  URDU_NEWS_ANCHOR = 'Urdu News Anchor',
  COMMERCIAL_AD = 'High-Impact Ad'
}

export interface VoiceAnalysis {
  pitch: string;
  tone: string;
  pace: string;
  emotion: string;
  recommendedModel: VoiceModel;
  stylePrompt: string;
  confidence: number;
}

export interface VoiceOverResult {
  id: string;
  text: string;
  audioUrl: string;
  timestamp: number;
  model: VoiceModel;
  emotionTag: string;
  artistStyle: ArtistStyle;
}
