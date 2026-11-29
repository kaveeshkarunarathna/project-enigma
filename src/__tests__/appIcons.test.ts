import fs from 'fs';
import path from 'path';

import { APP_ICON_COPY, APP_ICON_LIST, APP_ICONS, appIconFromNative, canUseAppIcon } from '@/domain/appIcons';

describe('app icons', () => {
  it('keeps the default icon free and the others for Plus', () => {
    expect(canUseAppIcon('default', false)).toBe(true);
    for (const id of APP_ICON_LIST.filter((i) => i !== 'default')) {
      expect(canUseAppIcon(id, false)).toBe(false);
      expect(canUseAppIcon(id, true)).toBe(true);
    }
  });

  it('reads the name the phone reports', () => {
    expect(appIconFromNative(null)).toBe('default');
    expect(appIconFromNative('Aurora')).toBe('aurora');
    expect(appIconFromNative('gold')).toBe('gold');
    expect(appIconFromNative('Unknown')).toBe('default');
  });

  it('matches the icons set up in app.json, and every picture exists', () => {
    const root = path.join(__dirname, '..', '..');
    const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
    const plugin = app.expo.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-alternate-app-icons');
    const configured = (plugin[1] as { name: string; ios: string; android: { foregroundImage: string } }[]);
    const natives = APP_ICON_LIST.map((id) => APP_ICONS[id].native).filter(Boolean);
    expect(configured.map((c) => c.name).sort()).toEqual([...natives].sort());
    for (const c of configured) {
      expect(fs.existsSync(path.join(root, c.ios))).toBe(true);
      expect(fs.existsSync(path.join(root, c.android.foregroundImage))).toBe(true);
    }
    for (const id of APP_ICON_LIST) {
      expect(APP_ICON_COPY[id].label.length).toBeGreaterThan(0);
      expect(fs.existsSync(path.join(root, 'assets/images/alt', `${id}-preview.png`))).toBe(true);
    }
  });
});
