import { generateId, nowIso } from '../core/tasks.js';

export const SCHEMA_VERSION = 2;

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  opacity: 0.95,
  alwaysOnTop: false,
  clickThrough: false,
  locked: false,
  autostart: false,
  showWeekNumbers: true,
  soundEnabled: true,
  calendarHidden: false,
};

export const DEFAULT_CATEGORIES = [
  { id: 'cat-estudo', name: 'Estudos', color: '#6366f1' },
  { id: 'cat-trabalho', name: 'Trabalho', color: '#10b981' },
  { id: 'cat-pessoal', name: 'Pessoal', color: '#f59e0b' },
  { id: 'cat-saude', name: 'Saúde', color: '#ef4444' },
];

export function normalizeCategory(cat) {
  const ts = nowIso();
  return {
    id: String(cat.id ?? generateId()),
    name: String(cat.name ?? 'Sem nome').trim(),
    color: cat.color ?? '#6366f1',
    createdAt: cat.createdAt ?? ts,
    updatedAt: cat.updatedAt ?? ts,
    deletedAt: cat.deletedAt ?? null,
    pendingSync: cat.pendingSync ?? true,
  };
}

export function normalizeTask(task) {
  const ts = nowIso();
  const rawRec = task.recurrence;
  const recurrence =
    typeof rawRec === 'string'
      ? { type: rawRec, daysOfWeek: Array.isArray(task.daysOfWeek) ? task.daysOfWeek : [] }
      : {
          type: rawRec?.type ?? 'once',
          daysOfWeek: Array.isArray(rawRec?.daysOfWeek) ? rawRec.daysOfWeek : [],
        };

  return {
    id: String(task.id ?? generateId()),
    title: String(task.title ?? '').trim(),
    categoryId: task.categoryId ? String(task.categoryId) : null,
    date: task.date ?? ts.slice(0, 10),
    startTime: task.startTime ?? '',
    endTime: task.endTime ?? '',
    focusAlert: Boolean(task.focusAlert),
    recurrence,
    completedDates: Array.isArray(task.completedDates) ? [...new Set(task.completedDates)] : [],
    focusSeconds: Number(task.focusSeconds ?? 0),
    createdAt: task.createdAt ?? ts,
    updatedAt: task.updatedAt ?? ts,
    deletedAt: task.deletedAt ?? null,
    pendingSync: task.pendingSync ?? true,
    priority: ['low', 'medium', 'high'].includes(task?.priority) ? task.priority : 'medium',
  };
}

export function createInitialState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    tasks: [],
    categories: DEFAULT_CATEGORIES.map((c) => normalizeCategory({ ...c, pendingSync: false })),
    settings: { ...DEFAULT_SETTINGS },
    lastSyncedAt: null,
  };
}

// Converte qualquer payload antigo da v1 para o formato v2 sem perder dados
export function migrateState(raw) {
  if (!raw || typeof raw !== 'object') {
    return createInitialState();
  }

  const rawTasks = Array.isArray(raw.tasks) ? raw.tasks : [];
  const rawCategories =
    Array.isArray(raw.categories) && raw.categories.length > 0
      ? raw.categories
      : DEFAULT_CATEGORIES;

  return {
    schemaVersion: SCHEMA_VERSION,
    tasks: rawTasks.map(normalizeTask),
    categories: rawCategories.map(normalizeCategory),
    settings: { ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) },
    lastSyncedAt: raw.lastSyncedAt ?? null,
  };
}