import { Fraunces_500Medium_Italic, useFonts } from '@expo-google-fonts/fraunces';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  const [loaded] = useFonts({ Fraunces_500Medium_Italic });
  if (!loaded) return null;
  return (
    <>
      <StatusBar style="light" />
      <Slot />
    </>
  );
}
