export const TIMER_MODES = {
  pomodoro: { label: 'Pomodoro (25/5)', focusSec: 25 * 60, breakSec: 5 * 60, countUp: false },
  long: { label: 'Foco Longo (50/10)', focusSec: 50 * 60, breakSec: 10 * 60, countUp: false },
  countdown: { label: 'Regressivo', focusSec: 15 * 60, breakSec: 0, countUp: false },
  stopwatch: { label: 'Livre', focusSec: 0, breakSec: 0, countUp: true },
};

export function createTimerState(mode = 'pomodoro', customMinutes = 15) {
  const preset = TIMER_MODES[mode] ?? TIMER_MODES.pomodoro;
  const durationSec = mode === 'countdown' ? customMinutes * 60 : preset.focusSec;

  return {
    mode,
    phase: 'focus', // 'focus' | 'break'
    running: false,
    linkedTaskId: null,
    durationSec,
    elapsedMs: 0,
    startedAt: null,
  };
}

export function startTimer(state, now = Date.now()) {
  if (state.running) return state;
  return { ...state, running: true, startedAt: now };
}

export function pauseTimer(state, now = Date.now()) {
  if (!state.running) return state;
  return {
    ...state,
    running: false,
    elapsedMs: state.elapsedMs + Math.max(0, now - state.startedAt),
    startedAt: null,
  };
}

export function getTimerSnapshot(state, now = Date.now()) {
  const totalElapsedMs = state.running
    ? state.elapsedMs + Math.max(0, now - state.startedAt)
    : state.elapsedMs;
  const elapsedSec = Math.floor(totalElapsedMs / 1000);
  const preset = TIMER_MODES[state.mode] ?? TIMER_MODES.pomodoro;

  if (preset.countUp) {
    return { displaySec: elapsedSec, elapsedSec, finished: false, progress: 0 };
  }

  const remainingSec = Math.max(0, state.durationSec - elapsedSec);
  const progress = state.durationSec > 0 ? Math.min(1, elapsedSec / state.durationSec) : 0;

  return {
    displaySec: remainingSec,
    elapsedSec,
    finished: remainingSec === 0,
    progress,
  };
}

export function advanceTimerPhase(state) {
  const preset = TIMER_MODES[state.mode];
  if (!preset || preset.breakSec === 0) {
    return createTimerState(state.mode);
  }

  const nextPhase = state.phase === 'focus' ? 'break' : 'focus';
  const durationSec = nextPhase === 'focus' ? preset.focusSec : preset.breakSec;

  return {
    ...state,
    phase: nextPhase,
    running: false,
    durationSec,
    elapsedMs: 0,
    startedAt: null,
  };
}

export function formatTimerSeconds(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(rem).padStart(2, '0');
  return hrs > 0 ? `${String(hrs).padStart(2, '0')}:${mm}:${ss}` : `${mm}:${ss}`;
}