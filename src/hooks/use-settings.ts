import { useCallback, useEffect, useState } from 'react';

import { getItem, setItem } from '@/storage';
import { defaultMood, MoodName, moods } from '@/theme/tokens';

export interface Settings {
  mood: MoodName;
  rpm: 33 | 45;
  crackle: boolean;
  source: 'demo' | 'spotify';
}

const KEY = 'vinyl-settings';
const defaults: Settings = { mood: defaultMood, rpm: 33, crackle: true, source: 'demo' };

export function useSettings() {
  const [settings, setSettings] = useState(defaults);

  useEffect(() => {
    getItem(KEY).then((raw) => {
      if (!raw) return;
      try {
        const s = JSON.parse(raw);
        setSettings({
          mood: s.mood in moods ? s.mood : defaults.mood,
          rpm: s.rpm === 45 ? 45 : 33,
          crackle: s.crackle !== false,
          source: s.source === 'spotify' ? 'spotify' : 'demo',
        });
      } catch {}
    }).catch(() => {});
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return [settings, update] as const;
}
