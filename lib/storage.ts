import { Settings, GeneratedContent } from '@/types';

const SETTINGS_KEY = 'seed-studio-settings';
const LIBRARY_KEY = 'seed-studio-library';

export const settingsStorage = {
  get: (): Settings | null => {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : null;
  },
  set: (settings: Settings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
};

export const libraryStorage = {
  get: (): GeneratedContent[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(LIBRARY_KEY);
    return data ? JSON.parse(data) : [];
  },
  add: (content: GeneratedContent) => {
    const library = libraryStorage.get();
    library.unshift(content);
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(library));
  },
  remove: (id: string) => {
    const library = libraryStorage.get().filter(item => item.id !== id);
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(library));
  }
};
