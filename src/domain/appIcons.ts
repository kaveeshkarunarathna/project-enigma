/**
 * Alternate app icons, a Plus keepsake: the Stellibria mark on the night of
 * each colourway, plus a gold one to match the gold-foil card. The default
 * icon is free. Drawn by `scripts/make-icons.py`; the native names must match
 * the `expo-alternate-app-icons` entries in app.json.
 *
 * Words the reader sees live in `APP_ICON_COPY`, so they can be translated
 * in one place.
 */

export type AppIconId = 'default' | 'aurora' | 'rose' | 'ocean' | 'gold';

export const APP_ICONS: Record<AppIconId, { native: string | null; plus: boolean }> = {
  default: { native: null, plus: false },
  aurora: { native: 'Aurora', plus: true },
  rose: { native: 'Rose', plus: true },
  ocean: { native: 'Ocean', plus: true },
  gold: { native: 'Gold', plus: true },
};

export const APP_ICON_LIST: AppIconId[] = ['default', 'aurora', 'rose', 'ocean', 'gold'];

export const APP_ICON_COPY: Record<AppIconId, { label: string }> = {
  default: { label: 'Stellibria' },
  aurora: { label: 'Aurora' },
  rose: { label: 'Rose dusk' },
  ocean: { label: 'Deep ocean' },
  gold: { label: 'Gold' },
};

/** The icon for a name the phone reports (null is the default icon). Unknown names count as the default. */
export function appIconFromNative(name: string | null | undefined): AppIconId {
  if (!name) return 'default';
  const lower = name.toLowerCase();
  return APP_ICON_LIST.find((id) => APP_ICONS[id].native?.toLowerCase() === lower) ?? 'default';
}

/** Whether the reader may switch to this icon now. */
export function canUseAppIcon(id: AppIconId, plus: boolean): boolean {
  return plus || !APP_ICONS[id].plus;
}
