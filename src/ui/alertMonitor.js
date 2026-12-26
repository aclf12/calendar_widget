import { getTasksForDate } from '../core/tasks.js';

function getTodayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getHHMM(date = new Date()) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    // Ignora se o navegador/sistema bloquear áudio automático
  }
}

export function createAlertMonitor({
  toastContainer,
  platform,
  getState,
  onExtendTask,
  onCompleteTask,
}) {
  let intervalId = null;
  const triggered = new Set();

  platform?.events?.onAlertResponse?.((data) => {
    if (!data || !data.taskId) return;
    const dateKey = data.dateKey || getTodayKey();
    if (data.action === 'extend' && data.minutes) {
      onExtendTask?.(data.taskId, Number(data.minutes), dateKey);
    } else if (data.action === 'complete') {
      onCompleteTask?.(data.taskId, dateKey);
    }
  });

  function showBanner({ title, body, taskId, dateKey }) {
    if (!toastContainer) return;

    const el = document.createElement('div');
    el.className = 'alert-toast';
    el.innerHTML = `
      <div class="alert-toast-title">${escapeHtml(title)}</div>
      ${body ? `<div class="alert-toast-body">${escapeHtml(body)}</div>` : ''}
      <div class="alert-toast-actions">
        ${
          taskId
            ? `
              <button type="button" class="chip-btn" data-extend="5">+5m</button>
              <button type="button" class="chip-btn" data-extend="10">+10m</button>
              <button type="button" class="chip-btn" data-extend="15">+15m</button>
              <button type="button" class="chip-btn is-selected" data-complete="1">Concluir</button>
            `
            : ''
        }
        <button type="button" class="chip-btn" data-close="1">OK</button>
      </div>
    `;

    el.addEventListener('click', (e) => {
      const extendBtn = e.target.closest('[data-extend]');
      if (extendBtn && taskId && dateKey) {
        onExtendTask?.(taskId, Number(extendBtn.dataset.extend), dateKey);
        el.remove();
        return;
      }
      if (e.target.closest('[data-complete]') && taskId && dateKey) {
        onCompleteTask?.(taskId, dateKey);
        el.remove();
        return;
      }
      if (e.target.closest('[data-close]')) {
        el.remove();
      }
    });

    toastContainer.appendChild(el);
  }

  function notify({ title, body = '', taskId = null, dateKey = null }) {
    const state = getState?.();
    if (state?.settings?.soundEnabled !== false) {
      playBeep();
    }

    showBanner({ title, body, taskId, dateKey });
    platform?.notifications?.show({ title, body, taskId, dateKey });
  }

  function checkTasks() {
    const state = getState?.();
    if (!state || !Array.isArray(state.tasks)) return;

    const now = new Date();
    const todayKey = getTodayKey(now);
    const nowHHMM = getHHMM(now);
    const todayTasks = getTasksForDate(state.tasks, todayKey);

    for (const task of todayTasks) {
      if (!task.focusAlert || !task.endTime) continue;
      if (task.completedDates.includes(todayKey)) continue;
      if (task.endTime !== nowHHMM) continue;

      const dedupeKey = `${todayKey}|${task.id}|${task.endTime}`;
      if (triggered.has(dedupeKey)) continue;

      triggered.add(dedupeKey);
      notify({
        title: `⏰ Horário encerrado: ${task.title}`,
        body: `A atividade chegou ao fim (${task.endTime}). Deseja estender ou concluir?`,
        taskId: task.id,
        dateKey: todayKey,
      });
    }
  }

  function start() {
    if (intervalId) return;
    checkTasks();
    intervalId = setInterval(checkTasks, 5000);
  }

  function stop() {
    if (!intervalId) return;
    clearInterval(intervalId);
    intervalId = null;
  }

  return { start, stop, notify };
}