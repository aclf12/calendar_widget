const memoryStore = new Map();

function hasLocalStorage() {
  try {
    return typeof globalThis.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function createWebPlatform() {
  return {
    name: 'web',
    capabilities: {
      isDesktop: false,
      isMobile: false,
      supportsWindowControls: false,
      supportsAutostart: false,
    },

    storage: {
      async get(key) {
        const raw = hasLocalStorage()
          ? globalThis.localStorage.getItem(key)
          : memoryStore.get(key) ?? null;
        if (!raw) return null;
        try {
          return JSON.parse(raw);
        } catch {
          return null;
        }
      },
      async set(key, value) {
        const serialized = JSON.stringify(value);
        if (hasLocalStorage()) {
          globalThis.localStorage.setItem(key, serialized);
        } else {
          memoryStore.set(key, serialized);
        }
      },
      async remove(key) {
        if (hasLocalStorage()) {
          globalThis.localStorage.removeItem(key);
        } else {
          memoryStore.delete(key);
        }
      },
    },

    window: {
      setAlwaysOnTop() {},
      setClickThrough() {},
      setOpacity() {},
      setAutostart() {},
      hide() {},
      quit() {},
    },

    notifications: {
      async show({ title, body }) {
        if (typeof globalThis.Notification === 'undefined') return;
        if (Notification.permission === 'granted') {
          new Notification(title, { body });
        }
      },
    },

    // <--- Trecho novo do passo 2
    events: {
      onOpenSettings() {},
      onSettingsUpdated() {},
      onAlertResponse() {},
    },
  };
}