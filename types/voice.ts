export interface TranscriptChunk {
  text: string;
  isFinal: boolean;
  confidence: number;
  timestamp: number;
}

export type VoiceState = "idle" | "connecting" | "listening" | "processing";

export interface AudioConfig {
  sampleRate: 16000;
  encoding: "linear16";
  channels: 1;
}

export interface DeepgramResponse {
  type: string;
  channel: {
    alternatives: Array<{
      transcript: string;
      confidence: number;
    }>;
  };
  is_final: boolean;
  speech_final: boolean;
}
