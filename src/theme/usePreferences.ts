import { useEffect, useState } from 'react';

// Preferences are saved in localStorage. Pages stay mounted between tabs, so the
// Preferences page announces changes with this event and other pages update live.
export const PREFS_EVENT = 'preferences-changed';

const read = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const readName = (): string => {
  const value = read<string | string[]>('name', '');
  // older versions stored the name as [""]
  return Array.isArray(value) ? value[0] ?? '' : value;
};

export const readThemeColor = (): string => read<string>('themeColor', 'tertiary');

export const announcePreferencesChange = () => window.dispatchEvent(new Event(PREFS_EVENT));

export function usePreferences() {
  const [name, setName] = useState(readName);
  const [themeColor, setThemeColor] = useState(readThemeColor);

  useEffect(() => {
    const update = () => {
      setName(readName());
      setThemeColor(readThemeColor());
    };
    window.addEventListener(PREFS_EVENT, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(PREFS_EVENT, update);
      window.removeEventListener('storage', update);
    };
  }, []);

  return { name, themeColor };
}
