import {
  TIMER_MODES,
  advanceTimerPhase,
  createTimerState,
  formatTimerSeconds,
  getTimerSnapshot,
  pauseTimer,
  startTimer,
} from '../core/timer.js';
import { getTasksForDate } from '../core/tasks.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function createTimerView(container, { onFinishPhase, onLogFocus }) {
  let timerState = createTimerState('pomodoro');
  let customMinutes = 15;
  let tickId = null;
  let lastContext = { selectedDate: '', tasks: [] };

  function stopTicker() {
    if (tickId) {
      clearInterval(tickId);
      tickId = null;
    }
  }

  function startTicker() {
    stopTicker();
    tickId = setInterval(syncClock, 250);
  }

  function syncClock() {
    const snap = getTimerSnapshot(timerState);
    const displayEl = container.querySelector('[data-timer-display]');
    const barEl = container.querySelector('[data-timer-bar]');

    if (displayEl) displayEl.textContent = formatTimerSeconds(snap.displaySec);
    if (barEl) barEl.style.width = `${Math.round(snap.progress * 100)}%`;

    if (timerState.running && snap.finished) {
      const finishedPhase = timerState.phase;
      const linkedTaskId = timerState.linkedTaskId;
      const elapsedSec = snap.elapsedSec;

      timerState = pauseTimer(timerState);
      stopTicker();

      if (finishedPhase === 'focus' && linkedTaskId && elapsedSec > 0) {
        onLogFocus(linkedTaskId, elapsedSec);
      }

      onFinishPhase({
        mode: timerState.mode,
        phase: finishedPhase,
      });

      timerState = advanceTimerPhase(timerState);
      timerState.linkedTaskId = linkedTaskId;
      render(lastContext);
    }
  }

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const { action, mode } = btn.dataset;
    if (action === 'select-mode' && mode) {
      stopTicker();
      const linked = timerState.linkedTaskId;
      timerState = createTimerState(mode, customMinutes);
      timerState.linkedTaskId = linked;
      render(lastContext);
    } else if (action === 'toggle-run') {
      if (timerState.running) {
        timerState = pauseTimer(timerState);
        stopTicker();
      } else {
        timerState = startTimer(timerState);
        startTicker();
      }
      render(lastContext);
    } else if (action === 'reset') {
      const snap = getTimerSnapshot(timerState);
      if (timerState.mode === 'stopwatch' && timerState.linkedTaskId && snap.elapsedSec > 0) {
        onLogFocus(timerState.linkedTaskId, snap.elapsedSec);
      }
      stopTicker();
      const linked = timerState.linkedTaskId;
      timerState = createTimerState(timerState.mode, customMinutes);
      timerState.linkedTaskId = linked;
      render(lastContext);
    } else if (action === 'skip-phase') {
      stopTicker();
      const linked = timerState.linkedTaskId;
      timerState = advanceTimerPhase(timerState);
      timerState.linkedTaskId = linked;
      render(lastContext);
    }
  });

  container.addEventListener('change', (e) => {
    if (e.target.matches('[data-timer-task]')) {
      timerState.linkedTaskId = e.target.value || null;
    } else if (e.target.matches('[data-custom-minutes]')) {
      customMinutes = Math.max(1, Math.min(240, Number(e.target.value) || 15));
      if (timerState.mode === 'countdown' && !timerState.running) {
        const linked = timerState.linkedTaskId;
        timerState = createTimerState('countdown', customMinutes);
        timerState.linkedTaskId = linked;
        render(lastContext);
      }
    }
  });

  function render(ctx) {
    lastContext = ctx;
    const snap = getTimerSnapshot(timerState);
    const dayTasks = getTasksForDate(ctx.tasks, ctx.selectedDate);
    const preset = TIMER_MODES[timerState.mode];

    const modeButtons = Object.entries(TIMER_MODES)
      .map(
        ([key, info]) => `
          <button
            type="button"
            class="chip-btn ${timerState.mode === key ? 'is-selected' : ''}"
            data-action="select-mode"
            data-mode="${key}"
          >
            ${escapeHtml(info.label)}
          </button>
        `
      )
      .join('');

    const taskOptions = dayTasks
      .map(
        (t) => `
          <option value="${escapeHtml(t.id)}" ${t.id === timerState.linkedTaskId ? 'selected' : ''}>
            ${escapeHtml(t.title)} (${Math.floor((t.focusSeconds ?? 0) / 60)}m focado)
          </option>
        `
      )
      .join('');

    container.innerHTML = `
      <div class="timer-modes">${modeButtons}</div>

      ${
        timerState.mode === 'countdown'
          ? `
            <label class="setting-row" style="margin-bottom: 10px;">
              <span>Duração (minutos)</span>
              <input class="input" style="width: 84px;" type="number" min="1" max="240" value="${customMinutes}" data-custom-minutes />
            </label>
          `
          : ''
      }

      <div class="timer-stage">
        <span class="timer-phase-badge">
          ${preset.countUp ? 'Tempo livre' : timerState.phase === 'focus' ? 'Foco' : 'Pausa'}
        </span>
        <div class="timer-clock" data-timer-display>${formatTimerSeconds(snap.displaySec)}</div>
        <div class="timer-progress">
          <div class="timer-progress-bar" data-timer-bar style="width:${Math.round(snap.progress * 100)}%"></div>
        </div>
      </div>

      <div class="timer-controls">
        <button type="button" class="btn-primary" data-action="toggle-run">
          ${timerState.running ? 'Pausar' : 'Iniciar'}
        </button>
        <button type="button" class="icon-btn" data-action="reset">
          ${timerState.mode === 'stopwatch' ? 'Salvar e zerar' : 'Resetar'}
        </button>
        ${
          preset.breakSec > 0
            ? `<button type="button" class="icon-btn" data-action="skip-phase">Pular fase</button>`
            : ''
        }
      </div>

      <label class="timer-link-label">
        <span>Vincular à rotina do dia</span>
        <select class="input" data-timer-task>
          <option value="">Nenhuma rotina vinculada</option>
          ${taskOptions}
        </select>
      </label>
    `;
  }

  function focusTask(taskId, { autoStart = true } = {}) {
    if (taskId && timerState.linkedTaskId === taskId && timerState.running) {
      render(lastContext);
      return;
    }
    stopTicker();
    timerState = createTimerState(timerState.mode, customMinutes);
    timerState.linkedTaskId = taskId || null;
    if (autoStart) {
      timerState = startTimer(timerState);
      startTicker();
    }
    render(lastContext);
  }

  return { render, focusTask };
}