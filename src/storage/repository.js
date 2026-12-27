import {
  createTask,
  updateTask,
  softDeleteTask,
  nowIso,
  normalizePriority,
} from '../core/tasks.js';
import {
  SCHEMA_VERSION,
  migrateState,
  normalizeCategory,
  normalizeTask,
} from './schema.js';

const STORAGE_KEY = 'calendar_widget_state_v2';
const LEGACY_KEYS = ['calendar_widget_data', 'calendarWidgetData'];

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
  let state = { ...migrateState(null), ownerUserId: null };
  const listeners = new Set();

  function notify(source = 'data') {
    for (const listener of listeners) {
      listener(state, source);
    }
  }

  async function persist(source = 'data') {
    await platform.storage.set(STORAGE_KEY, state);
    notify(source);
  }

  async function init() {
    let raw = await platform.storage.get(STORAGE_KEY);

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
    const rawOwnerUserId = raw?.ownerUserId ?? null;
    const migrated = migrateState(raw);
    const rawPriorityById = new Map(
      Array.isArray(raw?.tasks) ? raw.tasks.map((t) => [t.id, t.priority]) : []
    );

    state = {
      ...migrated,
      tasks: migrated.tasks.map((t) => ({
        ...t,
        priority: normalizePriority(t.priority ?? rawPriorityById.get(t.id)),
      })),
      ownerUserId: rawOwnerUserId,
    };

    if (needsMigration) {
      await persist('init');
    } else {
      notify('init');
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

    // --- Tarefas (CRUD local) ---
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
              priority: normalizePriority(input.priority ?? t.priority),
              focusAlert:
                input.focusAlert !== undefined
                  ? Boolean(input.focusAlert)
                  : Boolean(t.focusAlert),
              pendingSync: true,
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
              priority: normalizePriority(input.priority ?? created.priority),
              focusAlert: Boolean(input.focusAlert ?? created.focusAlert),
              pendingSync: true,
            },
          ],
        };
      }
      await persist('data');
      return state.tasks;
    },

    async replaceTasks(nextTasks) {
      const prevById = new Map(state.tasks.map((t) => [t.id, t]));
      state = {
        ...state,
        tasks: nextTasks.map((t) => {
          const prev = prevById.get(t.id);
          const changed =
            !prev ||
            prev.startTime !== t.startTime ||
            prev.endTime !== t.endTime ||
            prev.updatedAt !== t.updatedAt;
          return changed ? { ...t, updatedAt: t.updatedAt || nowIso(), pendingSync: true } : t;
        }),
      };
      await persist('data');
    },

    async deleteTask(taskId) {
      state = {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === taskId ? { ...softDeleteTask(t), pendingSync: true } : t
        ),
      };
      await persist('data');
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
          return { ...updateTask(t, { completedDates }), pendingSync: true };
        }),
      };
      await persist('data');
    },

    // --- Categorias (CRUD local: criar e editar) ---
    async saveCategory(input) {
      const normalized = normalizeCategory({ ...input, updatedAt: nowIso(), pendingSync: true });
      const exists = state.categories.some((c) => c.id === normalized.id);
      state = {
        ...state,
        categories: exists
          ? state.categories.map((c) => (c.id === normalized.id ? normalized : c))
          : [...state.categories, normalized],
      };
      await persist('data');
    },

    async deleteCategory(categoryId) {
      const ts = nowIso();
      state = {
        ...state,
        categories: state.categories.map((c) =>
          c.id === categoryId ? { ...c, deletedAt: ts, updatedAt: ts, pendingSync: true } : c
        ),
        tasks: state.tasks.map((t) =>
          t.categoryId === categoryId
            ? { ...t, categoryId: null, updatedAt: ts, pendingSync: true }
            : t
        ),
      };
      await persist('data');
    },

    // --- Configurações (locais por dispositivo) ---
    async updateSettings(patch) {
      state = {
        ...state,
        settings: { ...state.settings, ...patch },
      };
      await persist('settings');
    },

    // --- Isolamento entre contas ---
    async setOwnerUserId(userId) {
      state = {
        ...state,
        ownerUserId: userId ?? null,
      };
      await persist('sync');
    },

    async clearUserData() {
      state = {
        ...state,
        tasks: [],
        categories: [],
        ownerUserId: null,
        lastSyncedAt: null,
      };
      await persist('sync');
    },

    // --- Ponte com o SyncEngine (Supabase) ---
    getPendingChanges() {
      const tasks = state.tasks.filter((t) => t.pendingSync);
      const categories = state.categories.filter((c) => c.pendingSync);
      return {
        tasks,
        categories,
        total: tasks.length + categories.length,
      };
    },

    async markSynced({
      taskIds = [],
      categoryIds = [],
      purgedTaskIds = [],
      purgedCategoryIds = [],
      ownerUserId,
    } = {}) {
      const tSet = new Set(taskIds);
      const cSet = new Set(categoryIds);
      const purgedTSet = new Set(purgedTaskIds);
      const purgedCSet = new Set(purgedCategoryIds);

      state = {
        ...state,
        ownerUserId: ownerUserId !== undefined ? ownerUserId : state.ownerUserId,
        tasks: state.tasks
          .filter((t) => !purgedTSet.has(t.id))
          .map((t) => (tSet.has(t.id) ? { ...t, pendingSync: false } : t)),
        categories: state.categories
          .filter((c) => !purgedCSet.has(c.id))
          .map((c) => (cSet.has(c.id) ? { ...c, pendingSync: false } : c)),
        lastSyncedAt: nowIso(),
      };
      await persist('sync');
    },

    async applySyncedState({ tasks = [], categories = [], ownerUserId } = {}) {
      state = {
        ...state,
        ownerUserId: ownerUserId !== undefined ? ownerUserId : state.ownerUserId,
        tasks: tasks
          .filter((t) => !t.deletedAt)
          .map((t) => ({
            ...normalizeTask({ ...t, pendingSync: false }),
            priority: normalizePriority(t.priority),
            focusAlert: Boolean(t.focusAlert),
          })),
        categories: categories
          .filter((c) => !c.deletedAt)
          .map((c) => normalizeCategory({ ...c, pendingSync: false })),
        lastSyncedAt: nowIso(),
      };
      await persist('sync');
    },

    async mergeRemote({ tasks = [], categories = [] } = {}) {
      state = {
        ...state,
        tasks: mergeCollections(state.tasks, tasks, (t) => ({
          ...normalizeTask(t),
          priority: normalizePriority(t.priority),
        })),
        categories: mergeCollections(state.categories, categories, normalizeCategory),
        lastSyncedAt: nowIso(),
      };
      await persist('sync');
    },

    // --- Backup manual (.json) ---
    exportBackup() {
      return JSON.stringify(state, null, 2);
    },

    async importBackup(jsonString) {
      const parsed = JSON.parse(jsonString);
      const migrated = migrateState(parsed);
      const parsedPriorityById = new Map(
        Array.isArray(parsed?.tasks) ? parsed.tasks.map((t) => [t.id, t.priority]) : []
      );
      state = {
        ...migrated,
        ownerUserId: state.ownerUserId ?? null,
        tasks: migrated.tasks.map((t) => ({
          ...t,
          priority: normalizePriority(t.priority ?? parsedPriorityById.get(t.id)),
          pendingSync: true,
        })),
        categories: migrated.categories.map((c) => ({ ...c, pendingSync: true })),
      };
      await persist('data');
    },
  };
}