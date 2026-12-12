import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

// Skia on web needs CanvasKit loaded before the first Skia render. public/canvaskit.wasm is served at the root.
export default function Index() {
  return (
    <WithSkiaWeb
      opts={{ locateFile: (file: string) => `/${file}` }}
      getComponent={() => import('@/components/Player')}
    />
  );
}
