import { createWebPlatform } from './web.js';

export function createElectronPlatform() {
  const api = globalThis.window?.widgetAPI ?? {};
  const fallback = createWebPlatform();

  return {
    name: 'electron',
    capabilities: {
      isDesktop: true,
      isMobile: false,
      supportsWindowControls: true,
      supportsAutostart: true,
    },

    storage: {
      async get(key) {
        if (typeof api.loadData === 'function') {
          const data = await api.loadData(key);
          if (data !== undefined && data !== null) return data;
        }
        return fallback.storage.get(key);
      },
      async set(key, value) {
        if (typeof api.saveData === 'function') {
          await api.saveData(key, value);
          return;
        }
        await fallback.storage.set(key, value);
      },
      async remove(key) {
        if (typeof api.removeData === 'function') {
          await api.removeData(key);
          return;
        }
        await fallback.storage.remove(key);
      },
    },

    window: {
      setAlwaysOnTop(enabled) {
        api.setAlwaysOnTop?.(enabled);
      },
      setClickThrough(enabled) {
        api.setClickThrough?.(enabled);
      },
      setOpacity(value) {
        api.setOpacity?.(value);
      },
      setAutostart(enabled) {
        api.setAutostart?.(enabled);
      },
      hide() {
        api.hideWindow?.();
      },
      quit() {
        api.quitApp?.();
      },
    },

    notifications: {
      async show(payload) {
        if (typeof api.showAlert === 'function') {
          api.showAlert(payload);
          return;
        }
        await fallback.notifications.show(payload);
      },
    },
  };
}