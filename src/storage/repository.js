import { createTask, updateTask, softDeleteTask, nowIso } from '../core/tasks.js';
import {
  SCHEMA_VERSION,
  migrateState,
  normalizeCategory,
  normalizeTask,
} from './schema.js';

const STORAGE_KEY = 'calendar_widget_state_v2';
const LEGACY_KEYS = ['calendar_widget_data', 'calendarWidgetData'];

// Resolve conflitos entre dispositivos mantendo sempre a edição mais recente (updatedAt)
export function mergeCollections(localList, remoteList, normalizer) {
  const byId = new Map();

  for (const item of localList) {
    byId.set(item.id, item);
  }

  for (const rawRemote of remoteList) {
    const remote = normalizer({ ...rawRemote, pendingSync: false });
    const local = byId.get(remote.id);

    if (!local || remote.updatedAt > local.updatedAt) {
      byId.set(remote.id, remote);
    }
  }

  return Array.from(byId.values());
}

export function createRepository(platform) {
  let state = migrateState(null);
  const listeners = new Set();

  function notify() {
    for (const listener of listeners) {
      listener(state);
    }
  }

  async function persist() {
    await platform.storage.set(STORAGE_KEY, state);
    notify();
  }

  async function init() {
    let raw = await platform.storage.get(STORAGE_KEY);

    // Se ainda não existe v2, tenta importar automaticamente dados antigos da v1
    if (!raw) {
      for (const legacyKey of LEGACY_KEYS) {
        const legacy = await platform.storage.get(legacyKey);
        if (legacy) {
          raw = legacy;
          break;
        }
      }
    }

    const needsMigration = !raw || raw.schemaVersion !== SCHEMA_VERSION;
    state = migrateState(raw);

    if (needsMigration) {
      await persist();
    } else {
      notify();
    }

    return state;
  }

  return {
    init,

    getState() {
      return state;
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    // --- Tarefas ---
    async saveTask(input) {
      const existing = input.id ? state.tasks.find((t) => t.id === input.id) : null;
      if (existing) {
        state = {
          ...state,
          tasks: state.tasks.map((t) => {
            if (t.id !== existing.id) return t;
            const updated = updateTask(t, input);
            return {
              ...updated,
              focusAlert:
                input.focusAlert !== undefined
                  ? Boolean(input.focusAlert)
                  : Boolean(t.focusAlert),
            };
          }),
        };
      } else {
        const created = createTask(input);
        state = {
          ...state,
          tasks: [
            ...state.tasks,
            {
              ...created,
              focusAlert: Boolean(input.focusAlert ?? created.focusAlert),
            },
          ],
        };
      }
      await persist();
      return state.tasks;
    },

    async replaceTasks(nextTasks) {
      state = { ...state, tasks: nextTasks };
      await persist();
    },

    async deleteTask(taskId) {
      state = {
        ...state,
        tasks: state.tasks.map((t) => (t.id === taskId ? softDeleteTask(t) : t)),
      };
      await persist();
    },

    async toggleTaskCompleted(taskId, dateKey) {
      state = {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const exists = t.completedDates.includes(dateKey);
          const completedDates = exists
            ? t.completedDates.filter((d) => d !== dateKey)
            : [...t.completedDates, dateKey];
          return updateTask(t, { completedDates });
        }),
      };
      await persist();
    },

    // --- Categorias ---
    async saveCategory(input) {
      const normalized = normalizeCategory({ ...input, updatedAt: nowIso(), pendingSync: true });
      const exists = state.categories.some((c) => c.id === normalized.id);
      state = {
        ...state,
        categories: exists
          ? state.categories.map((c) => (c.id === normalized.id ? normalized : c))
          : [...state.categories, normalized],
      };
      await persist();
    },

    async deleteCategory(categoryId) {
      const ts = nowIso();
      state = {
        ...state,
        categories: state.categories.map((c) =>
          c.id === categoryId ? { ...c, deletedAt: ts, updatedAt: ts, pendingSync: true } : c
        ),
      };
      await persist();
    },

    // --- Configurações ---
    async updateSettings(patch) {
      state = {
        ...state,
        settings: { ...state.settings, ...patch },
      };
      await persist();
    },

    // --- Ponte pronta para a Nuvem (final da Fase 1) ---
    getPendingChanges() {
      return {
        tasks: state.tasks.filter((t) => t.pendingSync),
        categories: state.categories.filter((c) => c.pendingSync),
      };
    },

    async markSynced({ taskIds = [], categoryIds = [] } = {}) {
      const tSet = new Set(taskIds);
      const cSet = new Set(categoryIds);
      state = {
        ...state,
        tasks: state.tasks.map((t) => (tSet.has(t.id) ? { ...t, pendingSync: false } : t)),
        categories: state.categories.map((c) =>
          cSet.has(c.id) ? { ...c, pendingSync: false } : c
        ),
        lastSyncedAt: nowIso(),
      };
      await persist();
    },

    async mergeRemote({ tasks = [], categories = [] } = {}) {
      state = {
        ...state,
        tasks: mergeCollections(state.tasks, tasks, normalizeTask),
        categories: mergeCollections(state.categories, categories, normalizeCategory),
        lastSyncedAt: nowIso(),
      };
      await persist();
    },

    // --- Backup manual (.json) ---
    exportBackup() {
      return JSON.stringify(state, null, 2);
    },

    async importBackup(jsonString) {
      const parsed = JSON.parse(jsonString);
      state = migrateState(parsed);
      await persist();
    },
  };
}