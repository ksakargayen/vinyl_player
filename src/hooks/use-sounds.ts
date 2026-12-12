import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useEffect } from 'react';

const crackleFile = require('../../assets/audio/crackle.wav');
const dropFile = require('../../assets/audio/needle-drop.wav');
const CRACKLE_VOLUME = 0.7;

/** Vinyl crackle loop (fades with `playing`) and the needle-drop thump (`drop` fires it). */
export function useSounds({ crackle, playing, dropKey }: { crackle: boolean; playing: boolean; dropKey: number }) {
  const hiss = useAudioPlayer(crackleFile);
  const thump = useAudioPlayer(dropFile);

  // Mix with Spotify and other apps instead of interrupting them.
  useEffect(() => {
    setAudioModeAsync({ interruptionMode: 'mixWithOthers', playsInSilentMode: true }).catch(() => {});
    // eslint-disable-next-line react-hooks/immutability -- expo-audio players are configured by mutation
    hiss.loop = true;
  }, [hiss]);

  useEffect(() => {
    const target = crackle && playing ? CRACKLE_VOLUME : 0;
    if (target > 0 && !hiss.playing) hiss.play();
    const id = setInterval(() => {
      const v = hiss.volume + (target - hiss.volume) * 0.25;
      if (Math.abs(v - target) < 0.02) {
        hiss.volume = target;
        if (target === 0) hiss.pause();
        clearInterval(id);
      } else hiss.volume = v;
    }, 50);
    return () => clearInterval(id);
  }, [crackle, playing, hiss]);

  useEffect(() => {
    if (!dropKey || !crackle) return;
    thump.seekTo(0);
    thump.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dropKey]);
}
