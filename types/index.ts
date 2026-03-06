export interface Settings {
  apiKey: string;
  models: {
    seedream50Lite: string;
    seedream45: string;
    seedance15Pro: string;
  };
}

export interface ImageGenerationParams {
  model: string;
  prompt: string;
  image?: string;
  size?: string;
  seed?: number;
  watermark?: boolean;
}

export interface VideoGenerationParams {
  model: string;
  prompt: string;
  image?: string;
  ratio?: string;
  duration?: number;
  resolution?: string;
  generate_audio?: boolean;
  watermark?: boolean;
}

export interface GeneratedContent {
  id: string;
  type: 'image' | 'video';
  url: string;
  prompt: string;
  model: string;
  createdAt: number;
}
