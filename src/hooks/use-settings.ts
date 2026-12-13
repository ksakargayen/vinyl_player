import { useCallback, useEffect, useState } from 'react';

import { getItem, setItem } from '@/storage';
import { defaultRecordDesign, RecordDesign, recordDesigns } from '@/theme/tokens';

export interface Settings {
  design: RecordDesign;
  crackle: boolean;
  source: 'demo' | 'spotify';
}

const KEY = 'vinyl-settings';
const defaults: Settings = { design: defaultRecordDesign, crackle: true, source: 'demo' };

export function useSettings() {
  const [settings, setSettings] = useState(defaults);

  useEffect(() => {
    getItem(KEY).then((raw) => {
      if (!raw) return;
      try {
        const s = JSON.parse(raw);
        setSettings({
          design: recordDesigns.some((d) => d.id === s.design) ? s.design : defaults.design,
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
