import * as WebBrowser from 'expo-web-browser';

// Web: the Spotify popup lands here and hands the code back to the opener.
WebBrowser.maybeCompleteAuthSession();

export default function Callback() {
  return null;
}
