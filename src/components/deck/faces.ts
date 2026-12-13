import { FontHinting, Skia, SkFont, SkTypeface, useTypeface } from '@shopify/react-native-skia';

// Skia on web has no system fonts, so every face used on a canvas is bundled.
const files = {
  serif: require('@expo-google-fonts/fraunces/500Medium_Italic/Fraunces_500Medium_Italic.ttf'),
  sans: require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
  bold: require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'),
};

export interface Faces {
  serif: SkTypeface;
  sans: SkTypeface;
  bold: SkTypeface;
}

export function useFaces(): Faces | null {
  const serif = useTypeface(files.serif);
  const sans = useTypeface(files.sans);
  const bold = useTypeface(files.bold);
  return serif && sans && bold ? { serif, sans, bold } : null;
}

const fonts = new Map<SkTypeface, Map<number, SkFont>>();

/** Cached font for a face and size. */
export function font(face: SkTypeface, size: number) {
  const bySize = fonts.get(face) ?? new Map<number, SkFont>();
  fonts.set(face, bySize);
  let f = bySize.get(size);
  if (!f) {
    f = Skia.Font(face, size);
    // Sizes are in deck units and then scaled, so hinted (pixel-snapped) advances would drift.
    f.setHinting(FontHinting.None);
    f.setSubpixel(true);
    f.setLinearMetrics(true);
    bySize.set(size, f);
  }
  return f;
}
