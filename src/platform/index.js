import { createElectronPlatform } from './electron.js';
import { createWebPlatform } from './web.js';

let cachedPlatform = null;

export function getPlatform() {
  if (cachedPlatform) return cachedPlatform;

  if (globalThis.window?.widgetAPI) {
    cachedPlatform = createElectronPlatform();
  } else {
    // Na Fase 2 e 3 entram aqui: window.__TAURI__ e window.Capacitor
    cachedPlatform = createWebPlatform();
  }

  return cachedPlatform;
}