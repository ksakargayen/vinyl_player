import { useSyncExternalStore } from 'react';

import { MusicSource, TrackState } from '@/sources/types';

export function useSourceState(source: MusicSource): TrackState {
  return useSyncExternalStore(source.subscribe, () => source.state);
}
