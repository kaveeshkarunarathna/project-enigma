import Constants from 'expo-constants';
import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

import { DEV_TOOLS } from '@/features/dev/sampleData';

import { createDevStore, type DevStore } from './devStore';
import { createNativeStore } from './nativeStore';
import type { Store } from './store';

let store: Store | null | undefined;
let dev: DevStore | null = null;

/**
 * The store this copy of the app sells through:
 * - the real store (Google Play, later the App Store) in a build that has
 *   the billing module, unless `EXPO_PUBLIC_STORE=dev` asks for pretend;
 * - the pretend dev store in development (Expo Go, simulators);
 * - none otherwise, and the Supporter screen says where purchases work.
 */
export function getStore(): Store | null {
  if (store !== undefined) return store;
  const forceDev = process.env.EXPO_PUBLIC_STORE === 'dev';
  const native = !forceDev && requireOptionalNativeModule('ExpoIap') != null;
  if (native && (Platform.OS === 'android' || Platform.OS === 'ios')) {
    // Loaded only here, so Expo Go and web never touch the native module.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const iap = require('expo-iap') as typeof import('expo-iap');
    store = createNativeStore(iap, {
      platform: Platform.OS,
      packageName: Constants.expoConfig?.android?.package ?? 'com.stellibria.app',
    });
  } else if (DEV_TOOLS || forceDev) {
    store = dev = createDevStore();
  } else {
    store = null;
  }
  return store;
}

/** The pretend store, when it is the one in use. For the dev tools screen. */
export function getDevStore(): DevStore | null {
  getStore();
  return dev;
}
