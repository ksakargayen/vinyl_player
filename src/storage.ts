import * as SecureStore from 'expo-secure-store';

export const getItem = (k: string) => SecureStore.getItemAsync(k);
export const setItem = (k: string, v: string) => SecureStore.setItemAsync(k, v);
