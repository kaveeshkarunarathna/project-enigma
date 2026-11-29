import { requireOptionalNativeModule } from 'expo';
import { Platform, type ImageSourcePropType } from 'react-native';

import { APP_ICONS, appIconFromNative, type AppIconId } from '@/domain/appIcons';

type IconModule = typeof import('expo-alternate-app-icons');

let icons: IconModule | null | undefined;

/** The native module, or null in Expo Go, on the web and in tests. Loaded only when present. */
function iconModule(): IconModule | null {
  if (icons !== undefined) return icons;
  if (Platform.OS === 'web' || requireOptionalNativeModule('ExpoAlternateAppIcons') == null) {
    icons = null;
  } else {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-alternate-app-icons') as IconModule;
    icons = mod.supportsAlternateIcons ? mod : null;
  }
  return icons;
}

/** Whether this copy of the app can change its icon (a full build, not Expo Go or the web). */
export function appIconsSupported(): boolean {
  return iconModule() != null;
}

/** The icon on the home screen now. */
export function currentAppIcon(): AppIconId {
  try {
    return appIconFromNative(iconModule()?.getAppIconName());
  } catch {
    return 'default';
  }
}

/** Changes the home screen icon. Answers the icon now in place. */
export async function setAppIcon(id: AppIconId): Promise<AppIconId> {
  const mod = iconModule();
  if (!mod) return 'default';
  return appIconFromNative(await mod.setAlternateAppIcon(APP_ICONS[id].native));
}

/** Small pictures of each icon for the picker. */
export const APP_ICON_PREVIEWS: Record<AppIconId, ImageSourcePropType> = {
  default: require('../../../assets/images/alt/default-preview.png'),
  aurora: require('../../../assets/images/alt/aurora-preview.png'),
  rose: require('../../../assets/images/alt/rose-preview.png'),
  ocean: require('../../../assets/images/alt/ocean-preview.png'),
  gold: require('../../../assets/images/alt/gold-preview.png'),
};
