import { ImageGenerationParams, VideoGenerationParams } from '@/types';

export async function generateImage(params: ImageGenerationParams, apiKey: string) {
  const response = await fetch('/api/generate-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      apiKey,
      model: params.model,
      prompt: params.prompt,
      image: params.image,
      size: params.size || '2048x2048',
      seed: params.seed ?? -1,
      watermark: params.watermark ?? false,
      response_format: 'url'
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Image generation failed');
  }

  return response.json();
}

export async function generateVideo(params: VideoGenerationParams, apiKey: string) {
  const content: any[] = [{ type: 'text', text: params.prompt }];
  
  if (params.image) {
    content.push({
      type: 'image_url',
      image_url: { url: params.image }
    });
  }

  const response = await fetch('/api/generate-video', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      apiKey,
      model: params.model,
      content,
      ratio: params.ratio || '16:9',
      duration: params.duration || 5,
      resolution: params.resolution || '720p',
      generate_audio: params.generate_audio ?? true,
      watermark: params.watermark ?? false
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Video generation failed');
  }

  return response.json();
}

export async function getVideoTask(taskId: string, apiKey: string) {
  const response = await fetch(`/api/video-task/${taskId}`, {
    headers: { 'x-api-key': apiKey }
  });

  if (!response.ok) {
    throw new Error('Failed to fetch video task');
  }

  return response.json();
}
