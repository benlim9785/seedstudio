'use client';

import { useState, useEffect } from 'react';
import { settingsStorage, libraryStorage } from '@/lib/storage';
import { generateImage, generateVideo, getVideoTask } from '@/lib/api';
import { Settings, GeneratedContent } from '@/types';
import styles from './page.module.css';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'generate' | 'library' | 'settings'>('generate');
  const [generationType, setGenerationType] = useState<'image' | 'video'>('image');
  const [settings, setSettings] = useState<Settings | null>(null);
  const [library, setLibrary] = useState<GeneratedContent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imageModel, setImageModel] = useState<'seedream50Lite' | 'seedream45'>('seedream50Lite');
  const [customSize, setCustomSize] = useState(false);
  const [width, setWidth] = useState(2048);
  const [height, setHeight] = useState(2048);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);

  // Form states
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageSize, setImageSize] = useState('2048x2048');
  const [videoRatio, setVideoRatio] = useState('16:9');
  const [videoDuration, setVideoDuration] = useState(5);
  const [videoResolution, setVideoResolution] = useState('720p');
  const [generateAudio, setGenerateAudio] = useState(true);

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(setSettings);
    fetch('/api/library').then(r => r.json()).then(setLibrary);
  }, []);

  const handleGenerate = async () => {
    if (!settings?.apiKey) {
      setError('Please configure API key in settings');
      return;
    }
    if (!prompt) {
      setError('Please enter a prompt');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (generationType === 'image') {
        const modelId = imageModel === 'seedream50Lite' 
          ? settings.models.seedream50Lite 
          : settings.models.seedream45;
        
        const size = customSize ? `${width}x${height}` : imageSize;
        
        const result = await generateImage({
          model: modelId,
          prompt,
          image: imageUrl || undefined,
          size,
          watermark: false
        }, settings.apiKey);

        if (result.data?.[0]?.url) {
          const content: GeneratedContent = {
            id: Date.now().toString(),
            type: 'image',
            url: result.data[0].url,
            prompt,
            model: modelId,
            createdAt: Date.now()
          };
          setGeneratedContent(content);
        }
        setLoading(false);
      } else {
        const modelId = settings.models.seedance15Pro || 'seedance-1-5-pro-251215';
        const result = await generateVideo({
          model: modelId,
          prompt,
          image: imageUrl || undefined,
          ratio: videoRatio,
          duration: videoDuration,
          resolution: videoResolution,
          generate_audio: generateAudio,
          watermark: false
        }, settings.apiKey);

        // Poll for video completion
        const taskId = result.id;
        let attempts = 0;
        const maxAttempts = 60;

        const pollTask = async () => {
          const task = await getVideoTask(taskId, settings.apiKey);
          
          if (task.status === 'succeeded' && task.content?.video_url) {
            const content: GeneratedContent = {
              id: Date.now().toString(),
              type: 'video',
              url: task.content.video_url,
              prompt,
              model: modelId,
              createdAt: Date.now()
            };
            setGeneratedContent(content);
            setLoading(false);
          } else if (task.status === 'failed') {
            throw new Error('Video generation failed');
          } else if (attempts < maxAttempts) {
            attempts++;
            setTimeout(pollTask, 5000);
          } else {
            throw new Error('Video generation timeout');
          }
        };

        await pollTask();
      }
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    if (settings) {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      setError('');
      setActiveTab('generate');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteContent = async (id: string) => {
    const item = library.find(i => i.id === id);
    if (item) {
      await fetch('/api/save-asset', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type: item.type })
      });
    }
    await fetch('/api/library', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    const updated = await fetch('/api/library').then(r => r.json());
    setLibrary(updated);
  };

  const handleSaveToLibrary = async () => {
    if (generatedContent) {
      // Download asset to local server before saving
      const saveRes = await fetch('/api/save-asset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: generatedContent.url,
          id: generatedContent.id,
          type: generatedContent.type
        })
      });
      const { localUrl } = await saveRes.json();

      const localContent = { ...generatedContent, url: localUrl };
      await fetch('/api/library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(localContent)
      });
      const updated = await fetch('/api/library').then(r => r.json());
      setLibrary(updated);
      setGeneratedContent(null);
    }
  };

  const handleDownload = () => {
    if (generatedContent) {
      const a = document.createElement('a');
      a.href = generatedContent.url;
      a.download = `${generatedContent.type}-${generatedContent.id}.${generatedContent.type === 'image' ? 'jpg' : 'mp4'}`;
      a.click();
    }
  };

  if (!settings) {
    return (
      <div className={styles.container}>
        <div className={styles.setup}>
          <h1>Welcome to Seed Studio</h1>
          <p>Please configure your settings to get started</p>
          <button onClick={() => {
            setSettings({
              apiKey: '',
              models: {
                seedream50Lite: 'seedream-5-0-260128',
                seedream45: 'seedream-4-5-251128',
                seedance15Pro: 'seedance-1-5-pro-251215'
              }
            });
            setActiveTab('settings');
          }}>
            Configure Settings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Seed Studio</h1>
        <nav className={styles.nav}>
          <button 
            className={activeTab === 'generate' ? styles.active : ''}
            onClick={() => setActiveTab('generate')}
          >
            Generate
          </button>
          <button 
            className={activeTab === 'library' ? styles.active : ''}
            onClick={() => setActiveTab('library')}
          >
            Library
          </button>
          <button 
            className={activeTab === 'settings' ? styles.active : ''}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </nav>
      </header>

      {generatedContent && (
        <div className={styles.modal} onClick={() => setGeneratedContent(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h2>Generation Complete!</h2>
            {generatedContent.type === 'image' ? (
              <img src={generatedContent.url} alt={generatedContent.prompt} />
            ) : (
              <video src={generatedContent.url} controls />
            )}
            <p>{generatedContent.prompt}</p>
            <div className={styles.modalActions}>
              <button onClick={handleDownload}>Download</button>
              <button onClick={handleSaveToLibrary} className={styles.primary}>Save to Library</button>
              <button onClick={() => setGeneratedContent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <main className={styles.main}>
        {activeTab === 'generate' && (
          <div className={styles.generate}>
            <div className={styles.typeSelector}>
              <button 
                className={generationType === 'image' ? styles.active : ''}
                onClick={() => setGenerationType('image')}
              >
                Image
              </button>
              <button 
                className={generationType === 'video' ? styles.active : ''}
                onClick={() => setGenerationType('video')}
              >
                Video
              </button>
            </div>

            <div className={styles.form}>
              <label>
                Prompt
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe what you want to generate..."
                  rows={4}
                />
              </label>

              <label>
                Reference Image (optional)
                <input 
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className={styles.fileInput}
                />
                {imageUrl && <span className={styles.filePreview}>✓ Image loaded</span>}
              </label>

              {generationType === 'image' ? (
                <>
                  <label>
                    Model
                    <select value={imageModel} onChange={(e) => setImageModel(e.target.value as any)}>
                      <option value="seedream50Lite">Seedream 5.0 Lite</option>
                      <option value="seedream45">Seedream 4.5</option>
                    </select>
                  </label>

                  <label className={styles.checkbox}>
                    <input 
                      type="checkbox"
                      checked={customSize}
                      onChange={(e) => setCustomSize(e.target.checked)}
                    />
                    Custom Resolution
                  </label>

                  {customSize ? (
                    <div className={styles.resolution}>
                      <label>
                        Width (px)
                        <input 
                          type="number"
                          value={width}
                          onChange={(e) => setWidth(Number(e.target.value))}
                          min="1280"
                          max="6000"
                        />
                      </label>
                      <label>
                        Height (px)
                        <input 
                          type="number"
                          value={height}
                          onChange={(e) => setHeight(Number(e.target.value))}
                          min="720"
                          max="6000"
                        />
                      </label>
                    </div>
                  ) : (
                    <label>
                      Size
                      <select value={imageSize} onChange={(e) => setImageSize(e.target.value)}>
                        <option value="2048x2048">2048x2048 (1:1)</option>
                        <option value="2304x1728">2304x1728 (4:3)</option>
                        <option value="1728x2304">1728x2304 (3:4)</option>
                        <option value="2848x1600">2848x1600 (16:9)</option>
                        <option value="1600x2848">1600x2848 (9:16)</option>
                        <option value="3072x3072">3072x3072 (1:1 3K)</option>
                      </select>
                    </label>
                  )}
                </>
              ) : (
                <>
                  <label>
                    Aspect Ratio
                    <select value={videoRatio} onChange={(e) => setVideoRatio(e.target.value)}>
                      <option value="16:9">16:9</option>
                      <option value="9:16">9:16</option>
                      <option value="1:1">1:1</option>
                      <option value="4:3">4:3</option>
                      <option value="3:4">3:4</option>
                    </select>
                  </label>

                  <label>
                    Duration (seconds)
                    <input 
                      type="number"
                      min="4"
                      max="12"
                      value={videoDuration}
                      onChange={(e) => setVideoDuration(Math.min(12, Math.max(4, Number(e.target.value))))}
                    />
                  </label>

                  <label>
                    Resolution
                    <select value={videoResolution} onChange={(e) => setVideoResolution(e.target.value)}>
                      <option value="480p">480p</option>
                      <option value="720p">720p</option>
                      <option value="1080p">1080p</option>
                    </select>
                  </label>

                  <label className={styles.checkbox}>
                    <input 
                      type="checkbox"
                      checked={generateAudio}
                      onChange={(e) => setGenerateAudio(e.target.checked)}
                    />
                    Generate Audio
                  </label>
                </>
              )}

              {error && <div className={styles.error}>{error}</div>}

              <button 
                className={styles.generateBtn}
                onClick={handleGenerate}
                disabled={loading}
              >
                {loading ? 'Generating...' : 'Generate'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'library' && (
          <div className={styles.library}>
            {library.length === 0 ? (
              <p>No content generated yet</p>
            ) : (
              <div className={styles.grid}>
                {library.map((item) => (
                  <div key={item.id} className={styles.card}>
                    {item.type === 'image' ? (
                      <img src={item.url} alt={item.prompt} />
                    ) : (
                      <video src={item.url} controls />
                    )}
                    <div className={styles.cardInfo}>
                      <p>{item.prompt}</p>
                      <small>{item.model}</small>
                      <div className={styles.cardActions}>
                        <a href={item.url} download className={styles.downloadBtn}>Download</a>
                        <button onClick={() => handleDeleteContent(item.id)}>Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className={styles.settings}>
            <h2>Settings</h2>
            
            <label>
              API Key
              <input 
                type="password"
                value={settings.apiKey}
                onChange={(e) => setSettings({...settings, apiKey: e.target.value})}
                placeholder="Enter your BytePlus API key"
              />
            </label>

            <h3>Model Endpoints</h3>

            <label>
              Seedream 5.0 Lite
              <input 
                type="text"
                value={settings.models.seedream50Lite}
                onChange={(e) => setSettings({
                  ...settings, 
                  models: {...settings.models, seedream50Lite: e.target.value}
                })}
              />
            </label>

            <label>
              Seedream 4.5
              <input 
                type="text"
                value={settings.models.seedream45}
                onChange={(e) => setSettings({
                  ...settings, 
                  models: {...settings.models, seedream45: e.target.value}
                })}
              />
            </label>

            <label>
              Seedance 1.5 Pro
              <input 
                type="text"
                value={settings.models.seedance15Pro}
                onChange={(e) => setSettings({
                  ...settings, 
                  models: {...settings.models, seedance15Pro: e.target.value}
                })}
              />
            </label>

            <button onClick={handleSaveSettings}>Save Settings</button>
          </div>
        )}
      </main>
    </div>
  );
}
