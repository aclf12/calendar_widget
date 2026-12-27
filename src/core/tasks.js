import { formatDateKey, parseDateKey } from './calendar.js';

export const PRIORITY_WEIGHT = {
  high: 0,
  medium: 1,
  low: 2,
};

export function normalizePriority(value) {
  return value === 'high' || value === 'medium' || value === 'low' ? value : 'medium';
}

export function generateId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function nowIso() {
  return new Date().toISOString();
}

export function timeToMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes) {
  const clamped = Math.max(0, Math.min(1439, totalMinutes));
  const h = String(Math.floor(clamped / 60)).padStart(2, '0');
  const m = String(clamped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function createTask(input) {
  const ts = nowIso();
  return {
    id: input.id ?? generateId(),
    title: (input.title ?? '').trim(),
    categoryId: input.categoryId ?? null,
    priority: normalizePriority(input.priority),
    date: input.date, // YYYY-MM-DD (data inicial)
    startTime: input.startTime ?? '',
    endTime: input.endTime ?? '',
    recurrence: input.recurrence ?? { type: 'once', daysOfWeek: [] },
    completedDates: Array.isArray(input.completedDates) ? input.completedDates : [],
    focusSeconds: input.focusSeconds ?? 0,
    createdAt: input.createdAt ?? ts,
    updatedAt: ts,
    deletedAt: null,
    pendingSync: true,
  };
}

export function updateTask(task, patch) {
  return {
    ...task,
    ...patch,
    priority: normalizePriority(patch.priority ?? task.priority),
    updatedAt: nowIso(),
    pendingSync: true,
  };
}

export function softDeleteTask(task) {
  const ts = nowIso();
  return {
    ...task,
    deletedAt: ts,
    updatedAt: ts,
    pendingSync: true,
  };
}

export function isTaskScheduledForDate(task, dateKey) {
  if (task.deletedAt) return false;
  if (task.date && dateKey < task.date) return false;

  const rec = task.recurrence ?? { type: 'once' };
  const target = parseDateKey(dateKey);
  const dow = target.getDay(); // 0 = Dom ... 6 = Sáb

  switch (rec.type) {
    case 'once':
      return task.date === dateKey;
    case 'daily':
      return true;
    case 'weekdays':
      return dow >= 1 && dow <= 5;
    case 'custom':
      return Array.isArray(rec.daysOfWeek) && rec.daysOfWeek.includes(dow);
    case 'monthly': {
      if (!task.date) return false;
      const origin = parseDateKey(task.date);
      return origin.getDate() === target.getDate();
    }
    default:
      return task.date === dateKey;
  }
}

export function getTaskActionDate(task, selectedDate) {
  const recType = task.recurrence?.type ?? 'once';
  if (recType === 'once') {
    return task.date || selectedDate;
  }
  if (task.date && selectedDate < task.date) {
    return task.date;
  }
  return selectedDate;
}

export function isTaskCompleted(task, selectedDate) {
  const completed = Array.isArray(task.completedDates) ? task.completedDates : [];
  const actionDate = getTaskActionDate(task, selectedDate);
  return completed.includes(actionDate);
}

export function getTasksForDate(tasks, dateKey) {
  return tasks
    .filter((t) => isTaskScheduledForDate(t, dateKey))
    .sort((a, b) => {
      const aMin = timeToMinutes(a.startTime) ?? 9999;
      const bMin = timeToMinutes(b.startTime) ?? 9999;
      if (aMin !== bMin) return aMin - bMin;

      const aPri = PRIORITY_WEIGHT[normalizePriority(a.priority)];
      const bPri = PRIORITY_WEIGHT[normalizePriority(b.priority)];
      if (aPri !== bPri) return aPri - bPri;

      return a.title.localeCompare(b.title);
    });
}

// Retorna todas as tarefas ativas (atrasadas, hoje, futuras e recorrentes) em ordem cronológica
export function getAllActiveTasks(tasks, todayKey = formatDateKey(new Date())) {
  function getSortDate(task) {
    const recType = task.recurrence?.type ?? 'once';
    if (recType !== 'once') {
      return task.date && task.date > todayKey ? task.date : todayKey;
    }
    return task.date || '9999-99-99';
  }

  return tasks
    .filter((t) => !t.deletedAt)
    .sort((a, b) => {
      const dateCompare = getSortDate(a).localeCompare(getSortDate(b));
      if (dateCompare !== 0) return dateCompare;

      const aMin = timeToMinutes(a.startTime) ?? 9999;
      const bMin = timeToMinutes(b.startTime) ?? 9999;
      if (aMin !== bMin) return aMin - bMin;

      const aPri = PRIORITY_WEIGHT[normalizePriority(a.priority)];
      const bPri = PRIORITY_WEIGHT[normalizePriority(b.priority)];
      if (aPri !== bPri) return aPri - bPri;

      return a.title.localeCompare(b.title);
    });
}

// Estende uma rotina (+5/+10/+15 min) e empurra as próximas do dia se houver sobreposição
export function extendTaskWithCascade(tasks, targetId, extraMinutes, dateKey) {
  const dayTasks = getTasksForDate(tasks, dateKey).filter(
    (t) => timeToMinutes(t.startTime) !== null && timeToMinutes(t.endTime) !== null
  );

  const idx = dayTasks.findIndex((t) => t.id === targetId);
  if (idx === -1) {
    const fallback = tasks.find((t) => t.id === targetId && !t.deletedAt);
    if (!fallback || timeToMinutes(fallback.endTime) === null) return tasks;
    const newEnd = minutesToTime(timeToMinutes(fallback.endTime) + extraMinutes);
    return tasks.map((t) => (t.id === targetId ? updateTask(t, { endTime: newEnd }) : t));
  }

  const updates = new Map();
  const target = dayTasks[idx];
  let prevEnd = timeToMinutes(target.endTime) + extraMinutes;

  updates.set(target.id, updateTask(target, { endTime: minutesToTime(prevEnd) }));

  for (let i = idx + 1; i < dayTasks.length; i++) {
    const current = dayTasks[i];
    const start = timeToMinutes(current.startTime);
    const end = timeToMinutes(current.endTime);
    const duration = Math.max(5, end - start);

    if (start < prevEnd) {
      const newStart = prevEnd;
      const newEnd = newStart + duration;
      updates.set(
        current.id,
        updateTask(current, {
          startTime: minutesToTime(newStart),
          endTime: minutesToTime(newEnd),
        })
      );
      prevEnd = newEnd;
    } else {
      break;
    }
  }

  return tasks.map((task) => updates.get(task.id) ?? task);
}