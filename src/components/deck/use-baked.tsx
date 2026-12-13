import { drawAsImage, Group, SkImage } from '@shopify/react-native-skia';
import { ReactElement, useEffect, useState } from 'react';

/**
 * Bake a static element once into an image at `k` pixels per unit, so animation frames only
 * transform it. `box` is the element's area in its own units. Re-bakes when `k` or `deps` change.
 */
export function useBaked(render: () => ReactElement, box: { x: number; y: number; width: number; height: number }, k: number, deps: unknown[] = []) {
  const [image, setImage] = useState<SkImage | null>(null);
  useEffect(() => {
    let live = true;
    drawAsImage(
      <Group transform={[{ scale: k }, { translateX: -box.x }, { translateY: -box.y }]}>{render()}</Group>,
      { width: Math.ceil(box.width * k), height: Math.ceil(box.height * k) },
    ).then((img) => live && setImage(img)).catch((e) => console.warn('Bake failed', e));
    return () => void (live = false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, ...deps]);
  return image;
}
