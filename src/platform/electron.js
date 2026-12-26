import { createWebPlatform } from './web.js';

export function createElectronPlatform() {
  const api = globalThis.window?.widgetAPI ?? {};
  const fallback = createWebPlatform();
  const lastSentSettings = {};

  function sendSetting(key, value) {
    if (lastSentSettings[key] === value) return;
    lastSentSettings[key] = value;
    api.updateSettings?.({ [key]: value });
  }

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
        const local = await fallback.storage.get(key);
        if (local) return local;

        // Primeira execução na v2: importa os arquivos da v1 salvos em disco pelo Electron
        if (key === 'calendar_widget_state_v2' && typeof api.getTasks === 'function') {
          try {
            const [tasks, categories, settings] = await Promise.all([
              api.getTasks?.(),
              api.getCategories?.(),
              api.getSettings?.(),
            ]);

            const hasLegacy =
              (Array.isArray(tasks) && tasks.length > 0) ||
              (Array.isArray(categories) && categories.length > 0) ||
              (settings && Object.keys(settings).length > 0);

            if (hasLegacy) {
              return {
                tasks: Array.isArray(tasks) ? tasks : [],
                categories: Array.isArray(categories) ? categories : [],
                settings: settings ?? {},
              };
            }
          } catch {
            // Segue com estado inicial se ainda não houver arquivos v1
          }
        }

        return null;
      },

      async set(key, value) {
        await fallback.storage.set(key, value);

        if (key === 'calendar_widget_state_v2' && value) {
          try {
            if (Array.isArray(value.tasks)) await api.saveTasks?.(value.tasks);
            if (Array.isArray(value.categories)) await api.saveCategories?.(value.categories);
          } catch {
            // Mantém o estado salvo localmente mesmo se a escrita em disco falhar
          }
        }
      },

      async remove(key) {
        await fallback.storage.remove(key);
      },
    },

    window: {
      setLocked(enabled) {
        sendSetting('locked', enabled);
      },
      setLocked() { },
      setAlwaysOnTop(enabled) {
        sendSetting('alwaysOnTop', enabled);
      },
      setClickThrough(enabled) {
        sendSetting('clickThrough', enabled);
      },
      setOpacity(value) {
        sendSetting('opacity', value);
      },
      setAutostart(enabled) {
        sendSetting('autostart', enabled);
      },
      hide() {
        api.hide?.();
      },
      quit() {
        api.quit?.();
      },
      openDataFolder() {
        api.openDataFolder?.();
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

    events: {
      onOpenSettings(callback) {
        api.onOpenSettings?.(callback);
      },
      onSettingsUpdated(callback) {
        api.onSettingsUpdated?.((data) => {
          if (data && typeof data === 'object') {
            Object.assign(lastSentSettings, data);
          }
          callback(data);
        });
      },
      onAlertResponse(callback) {
        api.onAlertResponse?.(callback);
      },
    },
  };
}