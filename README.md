# Seed Studio

An open-source AIGC platform for enterprise users, integrating BytePlus Seedream and Seedance models for image and video generation.

## Features

- **Image Generation**: Create images using Seedream 5.0 Lite and Seedream 4.5
- **Video Generation**: Generate videos with Seedance 1.5 Pro
- **Content Library**: Save and manage generated content
- **Configurable Settings**: Add API keys and configure model endpoints

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

4. Configure your BytePlus API key in Settings

## Configuration

In the Settings tab, configure:
- **API Key**: Your BytePlus API key
- **Model Endpoints**: 
  - Seedream 5.0 Lite (default: `seedream-5-0-260128`)
  - Seedream 4.5 (default: `seedream-4-5-251128`)
  - Seedance 1.5 Pro (default: `seedance-1-5-pro-251215`)

## Usage

### Image Generation
1. Select "Image" type
2. Enter a prompt describing the image
3. Optionally add a reference image URL
4. Configure size and other parameters
5. Click "Generate"

### Video Generation
1. Select "Video" type
2. Enter a prompt describing the video
3. Optionally add a reference image URL
4. Configure aspect ratio, duration, resolution, and audio
5. Click "Generate" (video generation may take several minutes)

## Documentation

See the `./docs` folder for detailed API documentation:
- Image Generation API
- Video Generation API
- Model specifications
- Tutorials

## License

MIT
