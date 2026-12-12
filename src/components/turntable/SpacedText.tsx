import { SkFont, Text } from '@shopify/react-native-skia';
import { ComponentProps } from 'react';

interface Props {
  text: string;
  x: number;
  y: number;
  font: SkFont | null;
  spacing?: number;
  anchor?: 'start' | 'middle' | 'end';
  color?: ComponentProps<typeof Text>['color'];
  opacity?: number;
}

/** Advance width of one glyph (measureText returns ink bounds, which are 0 for spaces). */
export const advance = (font: SkFont, ch: string) => font.getGlyphWidths(font.getGlyphIDs(ch))[0] ?? 0;

/** Skia's Text has no letter-spacing, so lay glyphs out one by one. */
export function SpacedText({ text, x, y, font, spacing = 0, anchor = 'start', color = '#fff', opacity = 1 }: Props) {
  if (!font) return null;
  const chars = [...text];
  const widths = chars.map((c) => advance(font, c) + spacing);
  const total = widths.reduce((a, b) => a + b, 0) - spacing;
  let cx = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x;
  return (
    <>
      {chars.map((c, i) => {
        const gx = cx;
        cx += widths[i];
        return <Text key={i} x={gx} y={y} text={c} font={font} color={color} opacity={opacity} />;
      })}
    </>
  );
}
