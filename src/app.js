import { formatDateKey } from './core/calendar.js';
import { extendTaskWithCascade } from './core/tasks.js';
import { getPlatform } from './platform/index.js';
import { createRepository } from './storage/repository.js';
import { createCalendarView } from './ui/calendarView.js';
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
    onExtendTask(id, extraMinutes, dateKey) {
      const nextTasks = extendTaskWithCascade(repo.getState().tasks, id, extraMinutes, dateKey);
      repo.replaceTasks(nextTasks);
    },
    onDeleteTask: (id) => repo.deleteTask(id),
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

  function render() {
    const state = repo.getState();
    document.documentElement.dataset.theme = state.settings.theme;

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
  }

  repo.subscribe(render);
  render();
}

bootstrap();