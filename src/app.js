import { formatDateKey } from './core/calendar.js';
import { extendTaskWithCascade } from './core/tasks.js';
import { getPlatform } from './platform/index.js';
import { createRepository } from './storage/repository.js';
import { createAlertMonitor } from './ui/alertMonitor.js';
import { createCalendarView } from './ui/calendarView.js';
import { createSettingsView } from './ui/settingsView.js';
import { createTimerView } from './ui/timerView.js';
import { createTodoView } from './ui/todoView.js';

async function bootstrap() {
  const platform = getPlatform();
  const repo = createRepository(platform);
  await repo.init();

  const today = new Date();
  const uiState = {
    viewYear: today.getFullYear(),
    viewMonth: today.getMonth(),
    selectedDate: formatDateKey(today),
    activeTab: 'agenda',
  };

  function applyPlatformSettings(settings) {
    document.documentElement.dataset.theme = settings.theme;

    const isLocked = Boolean(settings.locked);
    document.querySelector('.app-shell')?.classList.toggle('is-locked', isLocked);

    const lockBtn = document.getElementById('btn-lock');
    if (lockBtn) {
      lockBtn.textContent = isLocked ? '🔒' : '🔓';
      lockBtn.title = isLocked ? 'Desbloquear posição' : 'Bloquear posição';
      lockBtn.classList.toggle('is-active', isLocked);
    }

    if (!platform.capabilities.supportsWindowControls) return;
    platform.window.setOpacity(settings.opacity);
    platform.window.setAlwaysOnTop(settings.alwaysOnTop);
    platform.window.setClickThrough(settings.clickThrough);
    platform.window.setLocked(isLocked);
    if (platform.capabilities.supportsAutostart) {
      platform.window.setAutostart(settings.autostart);
    }
  }

  function handleExtendTask(id, extraMinutes, dateKey) {
    const nextTasks = extendTaskWithCascade(repo.getState().tasks, id, extraMinutes, dateKey);
    repo.replaceTasks(nextTasks);
  }

  const alertMonitor = createAlertMonitor({
    toastContainer: document.getElementById('toast-root'),
    platform,
    getState: () => repo.getState(),
    onExtendTask: handleExtendTask,
    onCompleteTask: (id, dateKey) => repo.toggleTaskCompleted(id, dateKey),
  });

  const tabButtons = document.querySelectorAll('[data-tab]');
  const panels = {
    agenda: document.getElementById('tab-agenda'),
    timer: document.getElementById('tab-timer'),
    settings: document.getElementById('tab-settings'),
  };

  const calendarView = createCalendarView(document.getElementById('calendar-root'), {
    onSelectDate(dateKey) {
      uiState.selectedDate = dateKey;
      render();
    },
    onChangeMonth(year, month) {
      uiState.viewYear = year;
      uiState.viewMonth = month;
      render();
    },
    onGoToday() {
      const now = new Date();
      uiState.viewYear = now.getFullYear();
      uiState.viewMonth = now.getMonth();
      uiState.selectedDate = formatDateKey(now);
      render();
    },
  });

  const todoView = createTodoView(document.getElementById('todo-root'), {
    onAddTask: (input) => repo.saveTask(input),
    onToggleTask: (id, dateKey) => repo.toggleTaskCompleted(id, dateKey),
    onToggleFocus: (id) => {
      const task = repo.getState().tasks.find((t) => t.id === id);
      if (!task) return;
      repo.saveTask({ ...task, focusAlert: !task.focusAlert });
    },
    onExtendTask: handleExtendTask,
    onDeleteTask: (id) => repo.deleteTask(id),
  });

  const timerView = createTimerView(document.getElementById('timer-root'), {
    onFinishPhase({ phase }) {
      alertMonitor.notify({
        title: phase === 'focus' ? 'Bloco de foco concluído!' : 'Pausa finalizada!',
        body: phase === 'focus' ? 'Hora de descansar um pouco.' : 'Pronto para voltar ao foco.',
      });
    },
    onLogFocus(taskId, elapsedSec) {
      const task = repo.getState().tasks.find((t) => t.id === taskId);
      if (!task) return;
      repo.saveTask({
        ...task,
        focusSeconds: (task.focusSeconds ?? 0) + elapsedSec,
      });
    },
  });

  const settingsView = createSettingsView(document.getElementById('settings-root'), {
    platform,
    onUpdateSettings: (patch) => repo.updateSettings(patch),
    onSaveCategory: (cat) => repo.saveCategory(cat),
    onDeleteCategory: (id) => repo.deleteCategory(id),
    onExportBackup: () => repo.exportBackup(),
    onImportBackup: (json) => repo.importBackup(json),
  });

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      uiState.activeTab = btn.dataset.tab;
      render();
    });
  });

  document.getElementById('btn-toggle-theme')?.addEventListener('click', () => {
    const current = repo.getState().settings.theme;
    repo.updateSettings({ theme: current === 'dark' ? 'light' : 'dark' });
  });

  document.getElementById('btn-toggle-calendar')?.addEventListener('click', () => {
    const current = Boolean(repo.getState().settings.calendarHidden);
    repo.updateSettings({ calendarHidden: !current });
  });

  if (platform.capabilities.supportsWindowControls) {
    document.querySelectorAll('[data-desktop-only]').forEach((el) => {
      el.classList.remove('is-hidden');
    });

    document.getElementById('btn-lock')?.addEventListener('click', () => {
      const current = Boolean(repo.getState().settings.locked);
      repo.updateSettings({ locked: !current });
    });

    document.getElementById('btn-minimize')?.addEventListener('click', () => {
      platform.window.hide();
    });

    document.getElementById('btn-close')?.addEventListener('click', () => {
      platform.window.quit();
    });
  }

  platform.events?.onOpenSettings(() => {
    uiState.activeTab = 'settings';
    render();
  });

  platform.events?.onSettingsUpdated((partial) => {
    if (partial && typeof partial === 'object') {
      repo.updateSettings(partial);
    }
  });

  function render() {
    const state = repo.getState();
    applyPlatformSettings(state.settings);

    const calendarHidden = Boolean(state.settings.calendarHidden);
    document.getElementById('calendar-root')?.classList.toggle('is-hidden', calendarHidden);

    const toggleCalBtn = document.getElementById('btn-toggle-calendar');
    if (toggleCalBtn) {
      toggleCalBtn.textContent = calendarHidden ? '▸ Mostrar calendário' : '▾ Ocultar calendário';
    }

    tabButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === uiState.activeTab);
    });

    Object.entries(panels).forEach(([key, el]) => {
      el?.classList.toggle('is-hidden', key !== uiState.activeTab);
    });

    calendarView.render({
      year: uiState.viewYear,
      month: uiState.viewMonth,
      selectedDate: uiState.selectedDate,
      tasks: state.tasks,
      categories: state.categories,
      showWeekNumbers: state.settings.showWeekNumbers,
    });

    todoView.render({
      selectedDate: uiState.selectedDate,
      tasks: state.tasks,
      categories: state.categories,
    });

    timerView.render({
      selectedDate: uiState.selectedDate,
      tasks: state.tasks,
    });

    settingsView.render({
      settings: state.settings,
      categories: state.categories,
    });
  }

  repo.subscribe(render);
  render();
  alertMonitor.start();
}

bootstrap();