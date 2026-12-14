import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const diWeb = Platform.OS === 'web';

// SecureStore tidak tersedia di web, jadi gunakan localStorage sebagai fallback
// khusus pengembangan di browser.
export async function bacaToken(key) {
  if (diWeb) {
    try {
      return globalThis.localStorage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  return SecureStore.getItemAsync(key);
}

export async function simpanToken(key, value) {
  if (diWeb) {
    globalThis.localStorage?.setItem(key, value);
    return;
  }

  await SecureStore.setItemAsync(key, value);
}

export async function hapusToken(key) {
  if (diWeb) {
    globalThis.localStorage?.removeItem(key);
    return;
  }

  await SecureStore.deleteItemAsync(key);
}
