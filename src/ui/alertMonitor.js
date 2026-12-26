import { formatDateKey } from '../core/calendar.js';
import { getTasksForDate, timeToMinutes } from '../core/tasks.js';

function playAlertTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Navegador pode bloquear áudio antes da primeira interação do usuário
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function createAlertMonitor({ toastContainer, platform, getState, onExtendTask }) {
  const notifiedKeys = new Set();
  let intervalId = null;

  function showBanner({ title, body, taskId = null, dateKey = null }) {
    if (!toastContainer) return;

    const el = document.createElement('div');
    el.className = 'alert-toast';
    el.innerHTML = `
      <div class="alert-toast-text">
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(body)}</span>
      </div>
      <div class="alert-toast-actions">
        ${
          taskId
            ? `
              <button type="button" class="chip-btn" data-extend="5">+5m</button>
              <button type="button" class="chip-btn" data-extend="10">+10m</button>
            `
            : ''
        }
        <button type="button" class="chip-btn" data-close="1">OK</button>
      </div>
    `;

    el.addEventListener('click', (e) => {
      const extendBtn = e.target.closest('[data-extend]');
      if (extendBtn && taskId && dateKey) {
        onExtendTask(taskId, Number(extendBtn.dataset.extend), dateKey);
        el.remove();
        return;
      }
      if (e.target.closest('[data-close]')) {
        el.remove();
      }
    });

    toastContainer.appendChild(el);
  }

  function triggerAlert({ title, body, taskId = null, dateKey = null }) {
    const { settings } = getState();
    if (settings.soundEnabled) {
      playAlertTone();
    }
    showBanner({ title, body, taskId, dateKey });
    platform.notifications.show({ title, body, taskId });
  }

  function checkDeadlines() {
    const now = new Date();
    const todayKey = formatDateKey(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const { tasks } = getState();

    const todayTasks = getTasksForDate(tasks, todayKey);
    for (const task of todayTasks) {
      if (!task.endTime || task.completedDates.includes(todayKey)) continue;

      const endMinutes = timeToMinutes(task.endTime);
      if (endMinutes === null) continue;

      // Janela de 2 minutos para não disparar alertas velhos se o app abrir horas depois
      if (nowMinutes >= endMinutes && nowMinutes <= endMinutes + 2) {
        const key = `${todayKey}:${task.id}:${task.endTime}`;
        if (notifiedKeys.has(key)) continue;
        notifiedKeys.add(key);

        triggerAlert({
          title: 'Horário limite atingido',
          body: `${task.title} (${task.endTime})`,
          taskId: task.id,
          dateKey: todayKey,
        });
      }
    }
  }

  return {
    start() {
      if (intervalId) return;
      checkDeadlines();
      intervalId = setInterval(checkDeadlines, 5000);
    },
    stop() {
      if (!intervalId) return;
      clearInterval(intervalId);
      intervalId = null;
    },
    triggerAlert,
  };
}