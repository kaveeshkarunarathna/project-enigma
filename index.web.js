/* eslint-disable @typescript-eslint/no-require-imports */
// The web build (used only for previews and screenshots) has to download
// Skia's WebAssembly before any module that uses Skia is loaded: Skia's web
// API is built from that download when its module first runs. So the router,
// and with it every screen, is loaded only once Skia is ready.
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

LoadSkiaWeb({ locateFile: (file) => `/${file}` })
  .catch(() => {})
  .then(() => require('expo-router/entry'));
