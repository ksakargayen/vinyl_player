import { useFont } from '@shopify/react-native-skia';

const file = require('@expo-google-fonts/fraunces/500Medium_Italic/Fraunces_500Medium_Italic.ttf');

export const useFraunces = (size: number) => useFont(file, size);
