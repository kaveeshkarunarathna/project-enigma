import { DEV_TOOLS } from '@/features/dev/sampleData';

import { createDevStore, type DevStore } from './devStore';
import type { Store } from './store';

let dev: DevStore | null | undefined;

/** On the web there is no app store: the pretend store in development, else none. */
export function getStore(): Store | null {
  if (dev === undefined) dev = DEV_TOOLS || process.env.EXPO_PUBLIC_STORE === 'dev' ? createDevStore({ remember: true }) : null;
  return dev;
}

export function getDevStore(): DevStore | null {
  getStore();
  return dev ?? null;
}
