// Ícones SVG padronizados
const ICONS = {
  lockOpen: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>',
  lockClosed: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  soundOn: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  soundOff: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  edit: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>'
};

// Elementos de janela/controles
const shell = document.getElementById('shell');
const btnLock = document.getElementById('btn-lock');
const btnHide = document.getElementById('btn-hide');
const btnQuit = document.getElementById('btn-quit');

// Lista de navegação principal
const navAgenda = document.getElementById('nav-agenda');
const navTimer = document.getElementById('nav-timer');
const navTimerBadge = document.getElementById('nav-timer-badge');
const navCategories = document.getElementById('nav-categories');
const navSettings = document.getElementById('nav-settings');

// Páginas (Views)
const viewMain = document.getElementById('view-main');
const viewTimer = document.getElementById('view-timer');
const viewEditor = document.getElementById('view-editor');
const viewCategories = document.getElementById('view-categories');
const viewSettings = document.getElementById('view-settings');

const btnBackMain = document.getElementById('btn-back-main');
const editorPageTitle = document.getElementById('editor-page-title');
const btnDeleteInEditor = document.getElementById('btn-delete-in-editor');
const btnManageCategories = document.getElementById('btn-manage-categories');

// Gerenciador de Categorias
const catBackTopbar = document.getElementById('cat-back-topbar');
const btnBackCategories = document.getElementById('btn-back-categories');
const categoryForm = document.getElementById('category-form');
const catFormLabel = document.getElementById('cat-form-label');
const catNameInput = document.getElementById('cat-name-input');
const catColorSwatches = document.getElementById('cat-color-swatches');
const catColorInput = document.getElementById('cat-color-input');
const btnCancelCatEdit = document.getElementById('btn-cancel-cat-edit');
const btnSaveCategory = document.getElementById('btn-save-category');
const categoriesList = document.getElementById('categories-list');

// Elementos do cronômetro
const timerModeList = document.getElementById('timer-mode-list');
const timerCustomWrap = document.getElementById('timer-custom-wrap');
const timerCustomMin = document.getElementById('timer-custom-min');
const timerPresets = document.getElementById('timer-presets');
const timerCard = document.getElementById('timer-card');
const timerDisplay = document.getElementById('timer-display');
const timerPhaseBadge = document.getElementById('timer-phase-badge');
const timerProgressFill = document.getElementById('timer-progress-fill');
const btnTimerStart = document.getElementById('btn-timer-start');
const btnTimerReset = document.getElementById('btn-timer-reset');
const timerMuteBtn = document.getElementById('timer-mute-btn');
const timerTaskSelect = document.getElementById('timer-task-select');
const timerTrackedInfo = document.getElementById('timer-tracked-info');

// Elementos do calendário
const liveClock = document.getElementById('live-clock');
const todayLabel = document.getElementById('today-label');
const calendarExpanded = document.getElementById('calendar-expanded');
const calendarCollapsed = document.getElementById('calendar-collapsed');
const monthYearLabel = document.getElementById('month-year-label');
const weekdaysRow = document.getElementById('weekdays-row');
const daysGrid = document.getElementById('days-grid');
const btnPrevMonth = document.getElementById('btn-prev-month');
const btnNextMonth = document.getElementById('btn-next-month');
const btnToday = document.getElementById('btn-today');
const btnHideCalendar = document.getElementById('btn-hide-calendar');
const btnShowCalendar = document.getElementById('btn-show-calendar');
const btnPrevDay = document.getElementById('btn-prev-day');
const btnNextDay = document.getElementById('btn-next-day');
const btnTodayCompact = document.getElementById('btn-today-compact');
const compactDateLabel = document.getElementById('compact-date-label');
const holidayBanner = document.getElementById('holiday-banner');
const holidayNameEl = document.getElementById('holiday-name');

// Elementos do To-Do / Rotina e Formulário
const selectedDayText = document.getElementById('selected-day-text');
const dayProgressText = document.getElementById('day-progress-text');
const progressFill = document.getElementById('progress-fill');
const btnFocusMode = document.getElementById('btn-focus-mode');
const focusModeLabel = document.getElementById('focus-mode-label');
const focusPausedBanner = document.getElementById('focus-paused-banner');
const btnResumeFocus = document.getElementById('btn-resume-focus');
const btnToggleCompleted = document.getElementById('btn-toggle-completed');
const btnOpenForm = document.getElementById('btn-open-form');
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskStartDateInput = document.getElementById('task-start-date');
const taskStartTimeInput = document.getElementById('task-start-time');
const taskEndTimeInput = document.getElementById('task-end-time');
const taskCategorySelect = document.getElementById('task-category');
const taskPrioritySelect = document.getElementById('task-priority');
const colorSwatches = document.getElementById('color-swatches');
const taskColorInput = document.getElementById('task-color');
const taskRecurrenceSelect = document.getElementById('task-recurrence');
const customDaysPicker = document.getElementById('custom-days-picker');
const btnCancelForm = document.getElementById('btn-cancel-form');
const btnSaveTask = document.getElementById('btn-save-task');
const todoList = document.getElementById('todo-list');

// Elementos da Página de Configurações
const setTheme = document.getElementById('set-theme');
const setAccentSwatches = document.getElementById('set-accent-swatches');
const setAccentColor = document.getElementById('set-accent-color');
const setOpacity = document.getElementById('set-opacity');
const setOpacityVal = document.getElementById('set-opacity-val');
const setRadius = document.getElementById('set-radius');
const setRadiusVal = document.getElementById('set-radius-val');
const setFontSize = document.getElementById('set-font-size');
const setCompact = document.getElementById('set-compact');
const setWeekStart = document.getElementById('set-week-start');
const setWeekNumbers = document.getElementById('set-week-numbers');
const setHolidays = document.getElementById('set-holidays');
const setClockSeconds = document.getElementById('set-clock-seconds');
const setClock24h = document.getElementById('set-clock-24h');
const setAlwaysOnTop = document.getElementById('set-always-on-top');
const setLocked = document.getElementById('set-locked');
const setClickThrough = document.getElementById('set-click-through');
const setAutoStart = document.getElementById('set-auto-start');
const setFocusMode = document.getElementById('set-focus-mode');
const setSoundEnabled = document.getElementById('set-sound-enabled');
const btnExportBackup = document.getElementById('btn-export-backup');
const btnImportBackup = document.getElementById('btn-import-backup');
const btnOpenDataFolder = document.getElementById('btn-open-data-folder');
const btnResetAppearance = document.getElementById('btn-reset-appearance');
const backupFeedback = document.getElementById('backup-feedback');

// Estado geral
let currentSettings = {};
let tasks = [];
let categories = [];
let editingTaskId = null;
let editingCategoryId = null;
let activeTab = 'agenda'; // 'agenda' | 'timer' | 'categories' | 'settings'
let categoriesOpenedFromEditor = false;
let calendarHidden = false;
let hideCompleted = false;

const notifiedScheduleKeys = new Set();

let osToday = getTodayDateObj();
let viewYear = osToday.getFullYear();
let viewMonth = osToday.getMonth();
let selectedDateKey = formatDateKey(osToday);

const holidayCache = {};

const PRIORITY_LABELS = {
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa'
};

const RECURRENCE_LABELS = {
  daily: 'Diária',
  weekdays: 'Seg–Sex',
  custom: 'Semanal',
  monthly: 'Mensal',
  none: 'Única'
};

const SHORT_WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

// --- Navegação Principal entre Abas ---

function switchTab(tabName, options = {}) {
  activeTab = tabName;
  categoriesOpenedFromEditor = Boolean(options.fromEditor);

  viewMain.classList.add('is-hidden');
  viewTimer.classList.add('is-hidden');
  viewCategories.classList.add('is-hidden');
  viewEditor.classList.add('is-hidden');
  viewSettings.classList.add('is-hidden');

  navAgenda.classList.toggle('is-active', tabName === 'agenda');
  navTimer.classList.toggle('is-active', tabName === 'timer');
  navCategories.classList.toggle('is-active', tabName === 'categories');
  navSettings.classList.toggle('is-active', tabName === 'settings');

  if (tabName === 'agenda') {
    viewMain.classList.remove('is-hidden');
    editingTaskId = null;
  } else if (tabName === 'timer') {
    viewTimer.classList.remove('is-hidden');
    renderTimerTaskSelector();
    renderTimerUI();
  } else if (tabName === 'categories') {
    resetCategoryForm();
    renderCategoriesList();
    catBackTopbar.classList.toggle('is-hidden', !categoriesOpenedFromEditor);
    viewCategories.classList.remove('is-hidden');
  } else if (tabName === 'settings') {
    viewSettings.classList.remove('is-hidden');
    viewSettings.scrollTop = 0;
  }
}

navAgenda.addEventListener('click', () => switchTab('agenda'));
navTimer.addEventListener('click', () => switchTab('timer'));
navCategories.addEventListener('click', () => switchTab('categories', { fromEditor: false }));
navSettings.addEventListener('click', () => switchTab('settings'));

window.widgetAPI.onOpenSettings(() => {
  switchTab('settings');
});

// --- Ocultar / Mostrar Calendário ---

function applyCalendarVisibility() {
  calendarExpanded.classList.toggle('is-hidden', calendarHidden);
  calendarCollapsed.classList.toggle('is-hidden', !calendarHidden);
}

btnHideCalendar.addEventListener('click', () => {
  calendarHidden = true;
  applyCalendarVisibility();
  window.widgetAPI.updateSettings({ calendarHidden: true });
});

btnShowCalendar.addEventListener('click', () => {
  calendarHidden = false;
  applyCalendarVisibility();
  window.widgetAPI.updateSettings({ calendarHidden: false });
});

function shiftSelectedDay(deltaDays) {
  const next = addDays(parseDateKey(selectedDateKey), deltaDays);
  selectedDateKey = formatDateKey(next);
  viewYear = next.getFullYear();
  viewMonth = next.getMonth();
  renderAll();
}

btnPrevDay.addEventListener('click', () => shiftSelectedDay(-1));
btnNextDay.addEventListener('click', () => shiftSelectedDay(1));
btnTodayCompact.addEventListener('click', () => {
  osToday = getTodayDateObj();
  viewYear = osToday.getFullYear();
  viewMonth = osToday.getMonth();
  selectedDateKey = formatDateKey(osToday);
  renderAll();
});

// --- Motor de Categorias Personalizáveis ---

function getCategoryById(id) {
  return (
    categories.find((c) => c.id === id) ||
    categories[0] || { id: 'outro', label: 'Outro', color: '#64748b' }
  );
}

function renderCategorySelect(selectedId = null) {
  const prevValue = selectedId || taskCategorySelect.value;
  taskCategorySelect.innerHTML = categories
    .map((cat) => `<option value="${escapeHtml(cat.id)}">${escapeHtml(cat.label)}</option>`)
    .join('');

  if (categories.some((c) => c.id === prevValue)) {
    taskCategorySelect.value = prevValue;
  } else if (categories.length > 0) {
    taskCategorySelect.value = categories[0].id;
  }
}

async function persistCategories() {
  await window.widgetAPI.saveCategories(categories);
}

function setCatFormColor(hex) {
  catColorInput.value = hex;
  catColorSwatches.querySelectorAll('.swatch').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.color.toLowerCase() === hex.toLowerCase());
  });
}

function resetCategoryForm() {
  editingCategoryId = null;
  catFormLabel.textContent = 'Nova categoria';
  catNameInput.value = '';
  setCatFormColor('#3b82f6');
  btnSaveCategory.textContent = 'Adicionar categoria';
  btnCancelCatEdit.classList.add('is-hidden');
}

function renderCategoriesList() {
  categoriesList.innerHTML = categories
    .map((cat) => {
      const canDelete = categories.length > 1;
      return `
        <li class="category-item" data-id="${escapeHtml(cat.id)}">
          <span class="cat-dot-lg" style="background:${escapeHtml(cat.color)}"></span>
          <span class="cat-item-name">${escapeHtml(cat.label)}</span>
          <div class="cat-item-actions">
            <button type="button" class="task-action-btn btn-cat-edit" title="Editar categoria">${ICONS.edit}</button>
            ${canDelete
          ? `<button type="button" class="task-action-btn btn-delete btn-cat-del" title="Excluir categoria">${ICONS.trash}</button>`
          : ''
        }
          </div>
        </li>
      `;
    })
    .join('');

  categoriesList.querySelectorAll('.category-item').forEach((li) => {
    const id = li.dataset.id;

    li.querySelector('.btn-cat-edit').addEventListener('click', () => {
      const cat = categories.find((c) => c.id === id);
      if (!cat) return;
      editingCategoryId = cat.id;
      catFormLabel.textContent = 'Editando categoria';
      catNameInput.value = cat.label;
      setCatFormColor(cat.color);
      btnSaveCategory.textContent = 'Salvar alteração';
      btnCancelCatEdit.classList.remove('is-hidden');
      catNameInput.focus();
    });

    const delBtn = li.querySelector('.btn-cat-del');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        if (categories.length <= 1) return;
        categories = categories.filter((c) => c.id !== id);
        if (editingCategoryId === id) resetCategoryForm();
        await persistCategories();
        renderCategorySelect();
        renderCategoriesList();
        renderTodoSection();
      });
    }
  });
}

function returnFromCategoriesToEditor() {
  categoriesOpenedFromEditor = false;
  viewCategories.classList.add('is-hidden');
  navCategories.classList.remove('is-active');
  navAgenda.classList.add('is-active');
  renderCategorySelect(taskCategorySelect.value);
  viewEditor.classList.remove('is-hidden');
}

catColorSwatches.querySelectorAll('.swatch').forEach((btn) => {
  btn.addEventListener('click', () => setCatFormColor(btn.dataset.color));
});

catColorInput.addEventListener('input', () => setCatFormColor(catColorInput.value));
btnCancelCatEdit.addEventListener('click', resetCategoryForm);
btnBackCategories.addEventListener('click', returnFromCategoriesToEditor);

btnManageCategories.addEventListener('click', () => {
  switchTab('categories', { fromEditor: true });
});

categoryForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const label = catNameInput.value.trim();
  if (!label) return;
  const color = catColorInput.value || '#3b82f6';

  if (editingCategoryId) {
    const existing = categories.find((c) => c.id === editingCategoryId);
    if (existing) {
      const oldColor = existing.color;
      existing.label = label;
      existing.color = color;

      let tasksChanged = false;
      tasks.forEach((t) => {
        if (t.category === existing.id && (!t.color || t.color.toLowerCase() === oldColor.toLowerCase())) {
          t.color = color;
          tasksChanged = true;
        }
      });
      if (tasksChanged) await persistTasks();
    }
  } else {
    const newId = `cat-${Date.now()}`;
    categories.push({ id: newId, label, color });
    renderCategorySelect(newId);
    setActiveColor(color);
  }

  await persistCategories();
  resetCategoryForm();
  renderCategorySelect();
  renderCategoriesList();
  renderAll();
});

// --- Motor de Feriados Nacionais (Brasil - Offline) ---

function getEasterDate(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date, days) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function getBrazilianHolidaysForYear(year) {
  if (holidayCache[year]) return holidayCache[year];

  const easter = getEasterDate(year);
  const carnivalMon = addDays(easter, -48);
  const carnivalTue = addDays(easter, -47);
  const goodFriday = addDays(easter, -2);
  const corpusChristi = addDays(easter, 60);

  const map = {
    [`${year}-01-01`]: 'Confraternização Universal',
    [`${year}-04-21`]: 'Tiradentes',
    [`${year}-05-01`]: 'Dia do Trabalho',
    [`${year}-09-07`]: 'Independência do Brasil',
    [`${year}-10-12`]: 'Nossa Senhora Aparecida',
    [`${year}-11-02`]: 'Finados',
    [`${year}-11-15`]: 'Proclamação da República',
    [`${year}-11-20`]: 'Dia da Consciência Negra',
    [`${year}-12-25`]: 'Natal',
    [formatDateKey(carnivalMon)]: 'Carnaval (Ponto Facultativo)',
    [formatDateKey(carnivalTue)]: 'Carnaval',
    [formatDateKey(goodFriday)]: 'Sexta-Feira Santa',
    [formatDateKey(easter)]: 'Páscoa',
    [formatDateKey(corpusChristi)]: 'Corpus Christi'
  };

  holidayCache[year] = map;
  return map;
}

function getHolidayName(dateKey) {
  if (currentSettings.showHolidays === false) return null;
  const year = Number(dateKey.slice(0, 4));
  const map = getBrazilianHolidaysForYear(year);
  return map[dateKey] || null;
}

function getISOWeekNumber(date) {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  return Math.ceil((((temp - yearStart) / 86400000) + 1) / 7);
}

// --- Utilitários de Data, Cor e Tempo ---

function hexToRgbString(hex) {
  const clean = String(hex || '#6366f1').replace('#', '');
  if (clean.length !== 6) return '99, 102, 241';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return '99, 102, 241';
  return `${r}, ${g}, ${b}`;
}

function getTodayDateObj() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function timeToMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function minutesToTime(totalMin) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMin));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function getTaskStartTime(task, dateKey) {
  if (dateKey && task.startTimeOverrides && task.startTimeOverrides[dateKey]) {
    return task.startTimeOverrides[dateKey];
  }
  return task.startTime || task.time || '';
}

function getTaskEndTime(task, dateKey) {
  if (dateKey && task.endTimeOverrides && task.endTimeOverrides[dateKey]) {
    return task.endTimeOverrides[dateKey];
  }
  return task.endTime || '';
}

function setTaskTimeForDate(task, dateKey, newStartTime, newEndTime) {
  if (task.recurrence === 'none') {
    if (newStartTime !== undefined) task.startTime = newStartTime;
    if (newEndTime !== undefined) task.endTime = newEndTime;
  } else {
    if (newStartTime !== undefined) {
      if (!task.startTimeOverrides || typeof task.startTimeOverrides !== 'object') {
        task.startTimeOverrides = {};
      }
      task.startTimeOverrides[dateKey] = newStartTime;
    }
    if (newEndTime !== undefined) {
      if (!task.endTimeOverrides || typeof task.endTimeOverrides !== 'object') {
        task.endTimeOverrides = {};
      }
      task.endTimeOverrides[dateKey] = newEndTime;
    }
  }
}

// Estende o horário final da tarefa e empurra em cascata as próximas tarefas invadidas
async function extendTaskEndTime(taskId, dateKey, extraMinutes) {
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return;

  const targetDate = dateKey || formatDateKey(osToday);
  const now = new Date();
  const nowTotal = now.getHours() * 60 + now.getMinutes();

  const oldEndMin = timeToMinutes(getTaskEndTime(task, targetDate));
  const baseEndMin = oldEndMin !== null && oldEndMin >= nowTotal ? oldEndMin : nowTotal;
  const newEndMin = Math.min(23 * 60 + 59, baseEndMin + extraMinutes);
  const newEndTime = minutesToTime(newEndMin);

  const anchorOldEndMin = oldEndMin !== null ? oldEndMin : baseEndMin;
  const subsequentTasks = getTasksForDate(targetDate)
    .filter((t) => {
      if (t.id === task.id) return false;
      if (isTaskCompletedOnDate(t, targetDate)) return false;
      const tStartMin = timeToMinutes(getTaskStartTime(t, targetDate));
      return tStartMin !== null && tStartMin >= anchorOldEndMin;
    })
    .sort((a, b) => {
      return (
        timeToMinutes(getTaskStartTime(a, targetDate)) -
        timeToMinutes(getTaskStartTime(b, targetDate))
      );
    });

  setTaskTimeForDate(task, targetDate, undefined, newEndTime);
  notifiedScheduleKeys.delete(`${targetDate}:${task.id}:${newEndTime}`);

  let prevOldEndMin = anchorOldEndMin;
  let prevNewEndMin = newEndMin;

  for (const nextTask of subsequentTasks) {
    const curStartMin = timeToMinutes(getTaskStartTime(nextTask, targetDate));
    const curEndMin = timeToMinutes(getTaskEndTime(nextTask, targetDate));
    if (curStartMin === null) continue;

    const originalGap = Math.max(0, curStartMin - prevOldEndMin);
    const minGap = Math.min(originalGap, 1);
    const requiredStartMin = prevNewEndMin + minGap;
    const shiftMin = requiredStartMin - curStartMin;

    if (shiftMin <= 0) break;

    const shiftedStartMin = Math.min(23 * 60 + 59, curStartMin + shiftMin);
    const shiftedStartStr = minutesToTime(shiftedStartMin);

    let shiftedEndMin = shiftedStartMin;
    let shiftedEndStr;

    if (curEndMin !== null) {
      shiftedEndMin = Math.min(23 * 60 + 59, curEndMin + shiftMin);
      shiftedEndStr = minutesToTime(shiftedEndMin);
      notifiedScheduleKeys.delete(`${targetDate}:${nextTask.id}:${shiftedEndStr}`);
    }

    setTaskTimeForDate(nextTask, targetDate, shiftedStartStr, shiftedEndStr);

    prevOldEndMin = curEndMin !== null ? curEndMin : curStartMin;
    prevNewEndMin = shiftedEndMin;
  }

  await persistTasks();
  renderAll();
}

function formatTimeRange(task, dateKey) {
  const start = getTaskStartTime(task, dateKey);
  const end = getTaskEndTime(task, dateKey);
  if (!start && !end) return '';
  if (start && end) {
    const dur = calcDurationLabel(start, end);
    return dur ? `${start}–${end} (${dur})` : `${start}–${end}`;
  }
  return start ? start : `até ${end}`;
}

function calcDurationLabel(start, end) {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  let diff = (eh * 60 + em) - (sh * 60 + sm);
  if (diff <= 0) diff += 24 * 60;
  if (diff <= 0 || diff >= 24 * 60) return '';
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (h > 0 && m > 0) return `${h}h${String(m).padStart(2, '0')}`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

function formatTrackedSeconds(totalSec) {
  if (!totalSec || totalSec < 60) {
    return totalSec > 0 ? `${totalSec}s` : '';
  }
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

function formatTimerClock(sec, forceHours = false) {
  const safe = Math.max(0, sec);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0 || forceHours) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// --- Motor de Rotinas ---

function taskAppliesToDate(task, dateKey) {
  if (task.recurrence === 'none') {
    return task.startDate === dateKey;
  }
  if (dateKey < task.startDate) {
    return false;
  }

  const targetDate = parseDateKey(dateKey);
  const dow = targetDate.getDay();

  switch (task.recurrence) {
    case 'daily':
      return true;
    case 'weekdays':
      return dow >= 1 && dow <= 5;
    case 'custom':
      return Array.isArray(task.daysOfWeek) && task.daysOfWeek.includes(dow);
    case 'monthly': {
      const startDay = parseDateKey(task.startDate).getDate();
      const lastDay = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0).getDate();
      return targetDate.getDate() === Math.min(startDay, lastDay);
    }
    default:
      return false;
  }
}

function isTaskCompletedOnDate(task, dateKey) {
  return Array.isArray(task.completedDates) && task.completedDates.includes(dateKey);
}

function getTasksForDate(dateKey) {
  return tasks
    .filter((t) => taskAppliesToDate(t, dateKey))
    .sort((a, b) => {
      const ta = getTaskStartTime(a, dateKey);
      const tb = getTaskStartTime(b, dateKey);
      if (ta && tb) return ta.localeCompare(tb);
      if (ta) return -1;
      if (tb) return 1;
      return (a.createdAt || 0) - (b.createdAt || 0);
    });
}

function formatRecurrenceBadge(task) {
  if (task.recurrence === 'custom' && Array.isArray(task.daysOfWeek) && task.daysOfWeek.length > 0) {
    return task.daysOfWeek
      .slice()
      .sort((a, b) => a - b)
      .map((d) => SHORT_WEEKDAYS[d])
      .join(', ');
  }
  return RECURRENCE_LABELS[task.recurrence] || 'Rotina';
}

async function persistTasks() {
  await window.widgetAPI.saveTasks(tasks);
}

async function deleteTaskById(id) {
  if (timerState.linkedTaskId === id) {
    stopTimerInterval();
    timerState.linkedTaskId = null;
    timerState.linkedDateKey = null;
  }
  tasks = tasks.filter((t) => t.id !== id);
  await persistTasks();
  renderAll();
}

// --- Motor do Cronômetro / Pomodoro ---

const timerState = {
  mode: 'pomodoro25',
  phase: 'focus',
  running: false,
  remainingSec: 25 * 60,
  phaseTotalSec: 25 * 60,
  elapsedSec: 0,
  cycles: 1,
  linkedTaskId: null,
  linkedDateKey: null,
  muted: false,
  tickCounter: 0,
  intervalId: null
};

function playAlertBeep() {
  if (timerState.muted) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.14, ctx.currentTime + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.18 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.18);
      osc.stop(ctx.currentTime + idx * 0.18 + 0.26);
    });
  } catch {
    // Ignora se o áudio não estiver disponível
  }
}

function getModeDurations(mode) {
  if (mode === 'pomodoro25') return { focus: 25 * 60, breakSec: 5 * 60 };
  if (mode === 'pomodoro50') return { focus: 50 * 60, breakSec: 10 * 60 };
  const mins = Math.max(1, Math.min(360, Number(timerCustomMin.value) || 30));
  return { focus: mins * 60, breakSec: 0 };
}

function resetTimer(keepLinked = true) {
  stopTimerInterval();
  timerState.phase = 'focus';
  timerState.elapsedSec = 0;
  timerState.cycles = 1;

  if (timerState.mode === 'stopwatch') {
    timerState.remainingSec = 0;
    timerState.phaseTotalSec = 0;
  } else {
    const focusSec = getModeDurations(timerState.mode).focus;
    timerState.remainingSec = focusSec;
    timerState.phaseTotalSec = focusSec;
  }

  if (!keepLinked) {
    timerState.linkedTaskId = null;
    timerState.linkedDateKey = null;
  }

  renderTimerUI();
}

function stopTimerInterval() {
  if (timerState.intervalId) {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
  }
  timerState.running = false;
}

function recordSecondForLinkedTask() {
  if (!timerState.linkedTaskId) return false;
  const task = tasks.find((t) => t.id === timerState.linkedTaskId);
  if (!task) return false;

  const dateKey = timerState.linkedDateKey || selectedDateKey;
  if (!task.timeSpentByDate || typeof task.timeSpentByDate !== 'object') {
    task.timeSpentByDate = {};
  }
  const prev = task.timeSpentByDate[dateKey] || 0;
  task.timeSpentByDate[dateKey] = prev + 1;

  timerState.tickCounter++;
  if (timerState.tickCounter % 15 === 0) {
    persistTasks();
  }
  return Math.floor(prev / 60) !== Math.floor((prev + 1) / 60);
}

function startTimer() {
  if (timerState.running) return;

  if (timerState.mode !== 'stopwatch' && timerState.remainingSec <= 0) {
    const focusSec = getModeDurations(timerState.mode).focus;
    timerState.remainingSec = focusSec;
    timerState.phaseTotalSec = focusSec;
  }

  timerState.running = true;
  renderTimerUI();

  timerState.intervalId = setInterval(() => {
    if (timerState.mode === 'stopwatch') {
      timerState.elapsedSec++;
      const minuteChanged = recordSecondForLinkedTask();
      renderTimerUI();
      if (minuteChanged) renderTodoSection();
      return;
    }

    timerState.remainingSec--;

    let minuteChanged = false;
    if (timerState.phase === 'focus') {
      minuteChanged = recordSecondForLinkedTask();
    }

    if (timerState.remainingSec <= 0) {
      const finishedPhase = timerState.phase;
      const linkedTask = tasks.find((t) => t.id === timerState.linkedTaskId);

      stopTimerInterval();
      playAlertBeep();
      persistTasks();

      if (timerState.mode === 'pomodoro25' || timerState.mode === 'pomodoro50') {
        const durs = getModeDurations(timerState.mode);
        if (finishedPhase === 'focus') {
          timerState.phase = 'break';
          timerState.remainingSec = durs.breakSec;
          timerState.phaseTotalSec = durs.breakSec;
        } else {
          timerState.phase = 'focus';
          timerState.cycles++;
          timerState.remainingSec = durs.focus;
          timerState.phaseTotalSec = durs.focus;
        }
      } else {
        timerState.remainingSec = 0;
      }

      window.widgetAPI.showAlert({
        source: 'timer',
        finishedPhase,
        taskId: linkedTask ? linkedTask.id : null,
        dateKey: timerState.linkedDateKey || selectedDateKey,
        accentColor: linkedTask ? linkedTask.color : (currentSettings.accentColor || '#6366f1'),
        title:
          finishedPhase === 'break'
            ? '☕ Pausa encerrada!'
            : '⏰ Tempo da rotina encerrado!',
        message: linkedTask
          ? `Rotina "${linkedTask.title}" finalizou o tempo do cronômetro.`
          : 'O tempo configurado no cronômetro acabou.'
      });

      renderTimerUI();
      renderTodoSection();
      return;
    }

    renderTimerUI();
    if (minuteChanged) renderTodoSection();
  }, 1000);
}

function startOrPauseTimer() {
  if (timerState.running) {
    stopTimerInterval();
    persistTasks();
    renderTimerUI();
    renderTodoSection();
  } else {
    startTimer();
  }
}

function linkTaskToTimer(taskId) {
  timerState.linkedTaskId = taskId;
  timerState.linkedDateKey = selectedDateKey;
  switchTab('timer');
  renderTodoSection();
}

function renderTimerTaskSelector() {
  const dateKey = timerState.linkedDateKey || selectedDateKey;
  const dayTasks = getTasksForDate(dateKey);

  const options = ['<option value="">Sem tarefa vinculada</option>'].concat(
    dayTasks.map((t) => {
      const range = formatTimeRange(t, dateKey);
      const label = range ? `${t.title} (${range})` : t.title;
      return `<option value="${escapeHtml(t.id)}">${escapeHtml(label)}</option>`;
    })
  );

  timerTaskSelect.innerHTML = options.join('');
  if (timerState.linkedTaskId && dayTasks.some((t) => t.id === timerState.linkedTaskId)) {
    timerTaskSelect.value = timerState.linkedTaskId;
  } else {
    timerTaskSelect.value = '';
  }
}

function renderTimerUI() {
  const isCustom = timerState.mode === 'countdown';
  timerCustomWrap.classList.toggle('is-hidden', !isCustom);
  timerCard.classList.toggle('is-break', timerState.phase === 'break');
  timerCard.classList.toggle('is-running', timerState.running);

  timerModeList.querySelectorAll('.mode-pill').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.mode === timerState.mode);
  });

  let clockStr = '';
  let pct = 0;

  if (timerState.mode === 'stopwatch') {
    clockStr = formatTimerClock(timerState.elapsedSec, true);
    timerPhaseBadge.textContent = timerState.running ? 'Cronometrando...' : 'Cronômetro Livre';
    pct = timerState.running ? 100 : 0;
  } else {
    clockStr = formatTimerClock(timerState.remainingSec, false);
    if (timerState.phaseTotalSec > 0) {
      pct = Math.min(
        100,
        Math.max(0, Math.round(((timerState.phaseTotalSec - timerState.remainingSec) / timerState.phaseTotalSec) * 100))
      );
    }
    if (timerState.mode === 'countdown') {
      timerPhaseBadge.textContent = timerState.remainingSec === 0 ? 'Concluído!' : 'Regressivo';
    } else {
      timerPhaseBadge.textContent =
        timerState.phase === 'focus'
          ? `Foco · Ciclo ${timerState.cycles}`
          : `Pausa · Ciclo ${timerState.cycles}`;
    }
  }

  timerDisplay.textContent = clockStr;
  timerProgressFill.style.width = `${pct}%`;

  if (timerState.running) {
    navTimerBadge.textContent = clockStr;
    navTimerBadge.classList.remove('is-hidden');
    navTimer.classList.add('is-timer-running');
  } else {
    navTimerBadge.classList.add('is-hidden');
    navTimer.classList.remove('is-timer-running');
  }

  btnTimerStart.textContent = timerState.running ? 'Pausar' : 'Iniciar';
  timerMuteBtn.innerHTML = timerState.muted ? ICONS.soundOff : ICONS.soundOn;

  const linked = tasks.find((t) => t.id === timerState.linkedTaskId);
  if (linked) {
    const trackedSec =
      (linked.timeSpentByDate && linked.timeSpentByDate[timerState.linkedDateKey || selectedDateKey]) || 0;
    const tracked = formatTrackedSeconds(trackedSec);
    timerTrackedInfo.textContent = tracked
      ? `Tempo acumulado hoje nesta rotina: ${tracked}`
      : 'O tempo focado será salvo automaticamente nesta rotina.';
  } else {
    timerTrackedInfo.textContent = 'Selecione uma rotina acima ou clique em ▶ na Agenda.';
  }
}

timerModeList.querySelectorAll('.mode-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    timerState.mode = btn.dataset.mode;
    resetTimer(true);
  });
});

timerCustomMin.addEventListener('change', () => {
  if (timerState.mode === 'countdown' && !timerState.running) {
    resetTimer(true);
  }
});

timerPresets.querySelectorAll('.preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    timerCustomMin.value = btn.dataset.min;
    if (timerState.mode === 'countdown') {
      resetTimer(true);
    }
  });
});

timerTaskSelect.addEventListener('change', () => {
  timerState.linkedTaskId = timerTaskSelect.value || null;
  timerState.linkedDateKey = timerState.linkedTaskId ? selectedDateKey : null;
  renderTimerUI();
  renderTodoSection();
});

timerMuteBtn.addEventListener('click', () => {
  const nextEnabled = timerState.muted;
  timerState.muted = !nextEnabled;
  window.widgetAPI.updateSettings({ soundEnabled: nextEnabled });
  renderTimerUI();
});

btnTimerStart.addEventListener('click', startOrPauseTimer);
btnTimerReset.addEventListener('click', () => resetTimer(true));

// --- Resposta aos Botões do Alerta no Topo da Tela ---

window.widgetAPI.onAlertResponse(async ({ action, minutes, payload }) => {
  if (!payload) return;

  if (action === 'extend' && minutes > 0) {
    if (payload.taskId) {
      await extendTaskEndTime(payload.taskId, payload.dateKey, minutes);
    }

    if (payload.source === 'timer') {
      stopTimerInterval();
      if (payload.finishedPhase) {
        timerState.phase = payload.finishedPhase;
      }
      timerState.remainingSec = minutes * 60;
      timerState.phaseTotalSec = minutes * 60;
      startTimer();
    }
    return;
  }

  if (action === 'complete' && payload.taskId) {
    const task = tasks.find((t) => t.id === payload.taskId);
    if (task) {
      const targetDate = payload.dateKey || formatDateKey(osToday);
      if (!Array.isArray(task.completedDates)) task.completedDates = [];
      if (!task.completedDates.includes(targetDate)) {
        task.completedDates.push(targetDate);
        await persistTasks();
        renderAll();
      }
    }
  }
});

function checkScheduledEndTimeAlerts(now) {
  if (currentSettings.focusMode === false) return;

  const todayKey = formatDateKey(now);
  const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const todayTasks = getTasksForDate(todayKey);
  todayTasks.forEach((task) => {
    const effectiveEndTime = getTaskEndTime(task, todayKey);
    if (!effectiveEndTime || isTaskCompletedOnDate(task, todayKey)) return;
    if (effectiveEndTime !== currentHHMM) return;

    if (
      timerState.running &&
      timerState.linkedTaskId === task.id &&
      timerState.mode !== 'stopwatch'
    ) {
      return;
    }

    const notifKey = `${todayKey}:${task.id}:${effectiveEndTime}`;
    if (notifiedScheduleKeys.has(notifKey)) return;
    notifiedScheduleKeys.add(notifKey);

    playAlertBeep();
    window.widgetAPI.showAlert({
      source: 'schedule',
      taskId: task.id,
      dateKey: todayKey,
      accentColor: task.color || currentSettings.accentColor || '#6366f1',
      title: `⏰ Horário encerrado (${effectiveEndTime})`,
      message: `A rotina "${task.title}" chegou ao horário de término.`
    });
  });
}

// --- Relógio e Virada de Meia-Noite ---

function updateClockAndCheckMidnight() {
  const now = new Date();
  const timeOpts = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: currentSettings.clock24h === false
  };
  if (currentSettings.showSeconds) {
    timeOpts.second = '2-digit';
  }

  liveClock.textContent = now.toLocaleTimeString('pt-BR', timeOpts);

  todayLabel.textContent = capitalize(
    now.toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short'
    })
  );

  const currentKey = formatDateKey(now);
  const storedTodayKey = formatDateKey(osToday);

  if (currentKey !== storedTodayKey) {
    osToday = getTodayDateObj();
    viewYear = osToday.getFullYear();
    viewMonth = osToday.getMonth();
    selectedDateKey = currentKey;
    notifiedScheduleKeys.clear();
    renderAll();
  }

  checkScheduledEndTimeAlerts(now);
}

// --- Renderização do Calendário ---

function renderWeekdays() {
  const weekStartsOn = Number(currentSettings.weekStartsOn) === 1 ? 1 : 0;
  const showWeeks = Boolean(currentSettings.showWeekNumbers);

  weekdaysRow.classList.toggle('has-week-numbers', showWeeks);
  daysGrid.classList.toggle('has-week-numbers', showWeeks);

  const ordered = weekStartsOn === 1
    ? [...SHORT_WEEKDAYS.slice(1), SHORT_WEEKDAYS[0]]
    : SHORT_WEEKDAYS;

  const prefix = showWeeks ? '<div class="weekday week-num-header">Sem</div>' : '';

  weekdaysRow.innerHTML =
    prefix +
    ordered
      .map((day, idx) => {
        const isWeekend =
          (weekStartsOn === 0 && (idx === 0 || idx === 6)) ||
          (weekStartsOn === 1 && (idx === 5 || idx === 6));
        return `<div class="weekday ${isWeekend ? 'is-weekend' : ''}">${day}</div>`;
      })
      .join('');
}

function renderCalendar() {
  const weekStartsOn = Number(currentSettings.weekStartsOn) === 1 ? 1 : 0;
  const showWeeks = Boolean(currentSettings.showWeekNumbers);

  const monthDate = new Date(viewYear, viewMonth, 1);
  monthYearLabel.textContent = capitalize(
    monthDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  );

  const selObj = parseDateKey(selectedDateKey);
  const compactFormatted = capitalize(
    selObj.toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short'
    })
  );
  compactDateLabel.textContent =
    selectedDateKey === formatDateKey(osToday) ? `Hoje · ${compactFormatted}` : compactFormatted;

  renderWeekdays();

  const firstDayOfWeek = monthDate.getDay();
  const offset = (firstDayOfWeek - weekStartsOn + 7) % 7;

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();
  const todayKey = formatDateKey(osToday);
  const cells = [];

  for (let i = 0; i < 42; i++) {
    let cellDate;
    let isOtherMonth = false;

    if (i < offset) {
      const day = daysInPrevMonth - offset + i + 1;
      cellDate = new Date(viewYear, viewMonth - 1, day);
      isOtherMonth = true;
    } else if (i >= offset + daysInMonth) {
      const day = i - (offset + daysInMonth) + 1;
      cellDate = new Date(viewYear, viewMonth + 1, day);
      isOtherMonth = true;
    } else {
      const day = i - offset + 1;
      cellDate = new Date(viewYear, viewMonth, day);
    }

    if (showWeeks && i % 7 === 0) {
      const weekNum = getISOWeekNumber(addDays(cellDate, weekStartsOn === 0 ? 1 : 0));
      cells.push(`<div class="week-num-cell">${weekNum}</div>`);
    }

    const key = formatDateKey(cellDate);
    const dayOfWeek = cellDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isToday = key === todayKey;
    const isSelected = key === selectedDateKey;
    const holidayName = getHolidayName(key);

    const dayTasks = getTasksForDate(key);
    const dots = [];

    if (holidayName) {
      dots.push('<span class="day-dot" style="background:#ec4899"></span>');
    }
    if (dayTasks.length > 0) {
      const allDone = dayTasks.every((t) => isTaskCompletedOnDate(t, key));
      const dotColor = allDone ? '#4ade80' : (dayTasks[0].color || currentSettings.accentColor || '#a5b4fc');
      dots.push(`<span class="day-dot" style="background:${dotColor}"></span>`);
    }

    const classes = ['day-cell'];
    if (isOtherMonth) classes.push('is-other-month');
    if (isWeekend) classes.push('is-weekend');
    if (holidayName) classes.push('is-holiday');
    if (isToday) classes.push('is-today');
    if (isSelected) classes.push('is-selected');

    const tooltipParts = [];
    if (holidayName) tooltipParts.push(`Feriado: ${holidayName}`);
    if (dayTasks.length > 0) {
      const doneCount = dayTasks.filter((t) => isTaskCompletedOnDate(t, key)).length;
      tooltipParts.push(`${doneCount}/${dayTasks.length} concluídas`);
    }
    const titleAttr = tooltipParts.length > 0 ? `title="${escapeHtml(tooltipParts.join(' · '))}"` : '';

    cells.push(
      `<button class="${classes.join(' ')}" data-date="${key}" ${titleAttr}>
        <span class="day-num">${cellDate.getDate()}</span>
        <span class="day-dots">${dots.join('')}</span>
      </button>`
    );
  }

  daysGrid.innerHTML = cells.join('');

  daysGrid.querySelectorAll('.day-cell').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [y, m] = btn.dataset.date.split('-').map(Number);
      selectedDateKey = btn.dataset.date;

      if (m - 1 !== viewMonth || y !== viewYear) {
        viewYear = y;
        viewMonth = m - 1;
      }

      renderAll();
    });
  });
}

// --- Renderização da Lista de Rotinas ---

function renderTodoSection() {
  const holidayName = getHolidayName(selectedDateKey);
  if (holidayName) {
    holidayBanner.classList.remove('is-hidden');
    holidayNameEl.textContent = `Feriado: ${holidayName}`;
  } else {
    holidayBanner.classList.add('is-hidden');
  }

  const dateObj = parseDateKey(selectedDateKey);
  const formatted = capitalize(
    dateObj.toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short'
    })
  );
  selectedDayText.textContent =
    selectedDateKey === formatDateKey(osToday) ? `Hoje · ${formatted}` : formatted;

  const dayTasks = getTasksForDate(selectedDateKey);
  const completedCount = dayTasks.filter((t) =>
    isTaskCompletedOnDate(t, selectedDateKey)
  ).length;
  const totalCount = dayTasks.length;

  dayProgressText.textContent = `${completedCount}/${totalCount}`;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  progressFill.style.width = `${pct}%`;

  btnToggleCompleted.classList.toggle('is-active', hideCompleted);

  const visibleTasks = hideCompleted
    ? dayTasks.filter((t) => !isTaskCompletedOnDate(t, selectedDateKey))
    : dayTasks;

  if (visibleTasks.length === 0) {
    const emptyMsg =
      totalCount > 0 && hideCompleted
        ? 'Todas as tarefas deste dia foram concluídas!'
        : 'Nenhuma rotina para este dia. Clique em "+ Rotina" para começar.';
    todoList.innerHTML = `<li class="todo-empty">${emptyMsg}</li>`;
    return;
  }

  todoList.innerHTML = visibleTasks
    .map((task) => {
      const done = isTaskCompletedOnDate(task, selectedDateKey);
      const catInfo = getCategoryById(task.category);
      const taskColor = task.color || catInfo.color || '#6366f1';
      const priorityLabel = PRIORITY_LABELS[task.priority] || 'Média';
      const timeRange = formatTimeRange(task, selectedDateKey);
      const wasAdjusted = Boolean(
        (task.startTimeOverrides && task.startTimeOverrides[selectedDateKey]) ||
        (task.endTimeOverrides && task.endTimeOverrides[selectedDateKey])
      );
      const badgeText = formatRecurrenceBadge(task);
      const trackedSec = (task.timeSpentByDate && task.timeSpentByDate[selectedDateKey]) || 0;
      const trackedStr = formatTrackedSeconds(trackedSec);
      const isActiveTimer = timerState.linkedTaskId === task.id;

      return `
        <li
          class="todo-item ${done ? 'is-done' : ''} ${isActiveTimer ? 'is-timing' : ''}"
          style="border-left-color: ${escapeHtml(taskColor)}"
          data-id="${task.id}"
        >
          <button class="task-check" title="Marcar como concluída neste dia">
            ${done ? '✓' : ''}
          </button>
          <div class="task-content">
            <div class="task-top-line">
              ${timeRange
          ? `<span class="task-time" title="${wasAdjusted ? 'Horário ajustado hoje (volta ao padrão amanhã)' : ''}">${escapeHtml(timeRange)}${wasAdjusted ? ' ↻' : ''}</span>`
          : ''
        }
              <span class="task-title">${escapeHtml(task.title)}</span>
            </div>
            <div class="task-meta">
              <span class="cat-chip" style="background:${escapeHtml(taskColor)}26; color:${escapeHtml(taskColor)}">
                ${escapeHtml(catInfo.label)}
              </span>
              <span class="prio-chip prio-${task.priority || 'medium'}">${priorityLabel}</span>
              <span class="task-badge">${escapeHtml(badgeText)}</span>
              ${trackedStr ? `<span class="tracked-chip">Foco: ${trackedStr}</span>` : ''}
            </div>
          </div>
          <div class="task-actions">
            <button class="task-action-btn btn-focus" title="Cronometrar esta tarefa">${ICONS.play}</button>
            <button class="task-action-btn btn-edit" title="Editar rotina">${ICONS.edit}</button>
            <button class="task-action-btn btn-delete" title="Excluir rotina">${ICONS.trash}</button>
          </div>
        </li>
      `;
    })
    .join('');

  todoList.querySelectorAll('.todo-item').forEach((li) => {
    const id = li.dataset.id;

    li.querySelector('.task-check').addEventListener('click', async () => {
      const task = tasks.find((t) => t.id === id);
      if (!task) return;

      if (!Array.isArray(task.completedDates)) task.completedDates = [];
      const idx = task.completedDates.indexOf(selectedDateKey);

      if (idx >= 0) {
        task.completedDates.splice(idx, 1);
      } else {
        task.completedDates.push(selectedDateKey);
      }

      await persistTasks();
      renderAll();
    });

    li.querySelector('.btn-focus').addEventListener('click', () => {
      linkTaskToTimer(id);
    });

    li.querySelector('.btn-edit').addEventListener('click', () => {
      const task = tasks.find((t) => t.id === id);
      if (task) openEditorPage(task);
    });

    li.querySelector('.btn-delete').addEventListener('click', () => {
      deleteTaskById(id);
    });
  });
}

function renderAll() {
  renderCalendar();
  renderTodoSection();
  renderTimerTaskSelector();
  renderTimerUI();
}

// --- Página Dedicada de Criar / Editar Rotina ---

function setActiveColor(hex) {
  taskColorInput.value = hex;
  colorSwatches.querySelectorAll('.swatch').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.color.toLowerCase() === hex.toLowerCase());
  });
}

taskCategorySelect.addEventListener('change', () => {
  const cat = getCategoryById(taskCategorySelect.value);
  if (cat) setActiveColor(cat.color);
});

colorSwatches.querySelectorAll('.swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveColor(btn.dataset.color);
  });
});

taskColorInput.addEventListener('input', () => {
  setActiveColor(taskColorInput.value);
});

function getSelectedCustomDays() {
  return Array.from(customDaysPicker.querySelectorAll('.day-pill.is-active')).map(
    (btn) => Number(btn.dataset.day)
  );
}

function setSelectedCustomDays(days) {
  customDaysPicker.querySelectorAll('.day-pill').forEach((btn) => {
    const dayNum = Number(btn.dataset.day);
    btn.classList.toggle('is-active', days.includes(dayNum));
  });
}

function toggleCustomDaysVisibility() {
  const isCustom = taskRecurrenceSelect.value === 'custom';
  customDaysPicker.classList.toggle('is-hidden', !isCustom);
}

function openEditorPage(taskToEdit = null) {
  renderCategorySelect();

  if (taskToEdit) {
    editingTaskId = taskToEdit.id;
    editorPageTitle.textContent = 'Editar Rotina';
    taskTitleInput.value = taskToEdit.title;
    taskStartDateInput.value = taskToEdit.startDate || selectedDateKey;
    taskStartTimeInput.value = getTaskStartTime(taskToEdit, selectedDateKey);
    taskEndTimeInput.value = getTaskEndTime(taskToEdit, selectedDateKey);
    renderCategorySelect(taskToEdit.category);
    taskPrioritySelect.value = taskToEdit.priority || 'medium';
    const cat = getCategoryById(taskCategorySelect.value);
    setActiveColor(taskToEdit.color || cat.color);
    taskRecurrenceSelect.value = taskToEdit.recurrence || 'daily';
    setSelectedCustomDays(
      taskToEdit.daysOfWeek && taskToEdit.daysOfWeek.length > 0
        ? taskToEdit.daysOfWeek
        : [1, 2, 3, 4, 5]
    );
    btnSaveTask.textContent = 'Atualizar';
    btnDeleteInEditor.classList.remove('is-hidden');
  } else {
    editingTaskId = null;
    editorPageTitle.textContent = 'Nova Rotina';
    taskTitleInput.value = '';
    taskStartDateInput.value = selectedDateKey;
    taskStartTimeInput.value = '';
    taskEndTimeInput.value = '';
    const firstCat = categories[0] || { id: 'outro', color: '#3b82f6' };
    renderCategorySelect(firstCat.id);
    taskPrioritySelect.value = 'medium';
    setActiveColor(firstCat.color);
    taskRecurrenceSelect.value = 'daily';
    setSelectedCustomDays([1, 2, 3, 4, 5]);
    btnSaveTask.textContent = 'Salvar';
    btnDeleteInEditor.classList.add('is-hidden');
  }

  toggleCustomDaysVisibility();

  viewMain.classList.add('is-hidden');
  viewTimer.classList.add('is-hidden');
  viewCategories.classList.add('is-hidden');
  viewSettings.classList.add('is-hidden');
  viewEditor.classList.remove('is-hidden');
  viewEditor.scrollTop = 0;
  taskTitleInput.focus();
}

function closeEditorPage() {
  editingTaskId = null;
  switchTab('agenda');
}

btnOpenForm.addEventListener('click', () => openEditorPage(null));
btnBackMain.addEventListener('click', closeEditorPage);
btnCancelForm.addEventListener('click', closeEditorPage);
taskRecurrenceSelect.addEventListener('change', toggleCustomDaysVisibility);

btnDeleteInEditor.addEventListener('click', async () => {
  if (!editingTaskId) return;
  const idToDelete = editingTaskId;
  closeEditorPage();
  await deleteTaskById(idToDelete);
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!viewCategories.classList.contains('is-hidden') && categoriesOpenedFromEditor) {
    returnFromCategoriesToEditor();
  } else if (!viewEditor.classList.contains('is-hidden')) {
    closeEditorPage();
  } else if (!viewSettings.classList.contains('is-hidden')) {
    switchTab('agenda');
  }
});

customDaysPicker.querySelectorAll('.day-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    btn.classList.toggle('is-active');
  });
});

taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  if (!title) return;

  const startDate = taskStartDateInput.value || selectedDateKey;
  const recurrence = taskRecurrenceSelect.value;
  let daysOfWeek = [];

  if (recurrence === 'custom') {
    daysOfWeek = getSelectedCustomDays();
    if (daysOfWeek.length === 0) {
      daysOfWeek = [parseDateKey(startDate).getDay()];
    }
  }

  const startTime = taskStartTimeInput.value || '';
  const endTime = taskEndTimeInput.value || '';
  const category = taskCategorySelect.value;
  const color = taskColorInput.value || '#3b82f6';
  const priority = taskPrioritySelect.value;

  if (editingTaskId) {
    const existing = tasks.find((t) => t.id === editingTaskId);
    if (existing) {
      existing.title = title;
      existing.startDate = startDate;
      existing.startTime = startTime;
      existing.endTime = endTime;
      existing.category = category;
      existing.color = color;
      existing.priority = priority;
      existing.recurrence = recurrence;
      existing.daysOfWeek = daysOfWeek;
      if (existing.startTimeOverrides && existing.startTimeOverrides[selectedDateKey]) {
        delete existing.startTimeOverrides[selectedDateKey];
      }
      if (existing.endTimeOverrides && existing.endTimeOverrides[selectedDateKey]) {
        delete existing.endTimeOverrides[selectedDateKey];
      }
      delete existing.time;
    }
  } else {
    tasks.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      startTime,
      endTime,
      category,
      color,
      priority,
      recurrence,
      daysOfWeek,
      startDate,
      completedDates: [],
      timeSpentByDate: {},
      startTimeOverrides: {},
      endTimeOverrides: {},
      createdAt: Date.now()
    });
  }

  await persistTasks();
  closeEditorPage();
  renderAll();
});

btnToggleCompleted.addEventListener('click', () => {
  hideCompleted = !hideCompleted;
  renderTodoSection();
});

// --- Navegação do Calendário ---

btnPrevMonth.addEventListener('click', () => {
  viewMonth--;
  if (viewMonth < 0) {
    viewMonth = 11;
    viewYear--;
  }
  renderCalendar();
});

btnNextMonth.addEventListener('click', () => {
  viewMonth++;
  if (viewMonth > 11) {
    viewMonth = 0;
    viewYear++;
  }
  renderCalendar();
});

btnToday.addEventListener('click', () => {
  osToday = getTodayDateObj();
  viewYear = osToday.getFullYear();
  viewMonth = osToday.getMonth();
  selectedDateKey = formatDateKey(osToday);
  renderAll();
});

// --- Painel Completo de Configurações, Temas e Backup ---

function showBackupFeedback(message, isError = false) {
  backupFeedback.textContent = message;
  backupFeedback.classList.remove('is-hidden', 'is-error', 'is-success');
  backupFeedback.classList.add(isError ? 'is-error' : 'is-success');
}

function applyVisualSettings(s) {
  const resolvedTheme = s.theme === 'system' ? (s.systemTheme || 'dark') : (s.theme || 'dark');
  shell.classList.toggle('theme-dark', resolvedTheme !== 'light');
  shell.classList.toggle('theme-light', resolvedTheme === 'light');

  shell.classList.remove('font-small', 'font-normal', 'font-large');
  shell.classList.add(`font-${s.fontSize || 'normal'}`);
  shell.classList.toggle('is-compact', Boolean(s.compactMode));

  const accent = s.accentColor || '#6366f1';
  const opacity = Math.min(100, Math.max(25, Number(s.bgOpacity ?? 90))) / 100;
  const radius = Math.min(24, Math.max(0, Number(s.borderRadius ?? 16)));

  shell.style.setProperty('--accent', accent);
  shell.style.setProperty('--accent-rgb', hexToRgbString(accent));
  shell.style.setProperty('--bg-opacity', String(opacity));
  shell.style.setProperty('--radius', `${radius}px`);
}

function syncSettingsControls(s) {
  setTheme.value = s.theme || 'dark';
  const accent = s.accentColor || '#6366f1';
  setAccentColor.value = accent;
  setAccentSwatches.querySelectorAll('.swatch').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.color.toLowerCase() === accent.toLowerCase());
  });

  const op = Number(s.bgOpacity ?? 90);
  setOpacity.value = op;
  setOpacityVal.textContent = `${op}%`;

  const rad = Number(s.borderRadius ?? 16);
  setRadius.value = rad;
  setRadiusVal.textContent = `${rad}px`;

  setFontSize.value = s.fontSize || 'normal';
  setCompact.checked = Boolean(s.compactMode);

  setWeekStart.value = String(Number(s.weekStartsOn) === 1 ? 1 : 0);
  setWeekNumbers.checked = Boolean(s.showWeekNumbers);
  setHolidays.checked = s.showHolidays !== false;
  setClockSeconds.checked = Boolean(s.showSeconds);
  setClock24h.checked = s.clock24h !== false;

  setAlwaysOnTop.checked = Boolean(s.alwaysOnTop);
  setLocked.checked = Boolean(s.locked);
  setClickThrough.checked = Boolean(s.clickThrough);
  setAutoStart.checked = Boolean(s.autoStart);
  setFocusMode.checked = s.focusMode !== false;
  setSoundEnabled.checked = s.soundEnabled !== false;
}

function renderSettings(s) {
  currentSettings = s;

  shell.classList.toggle('is-locked', Boolean(s.locked));
  shell.classList.toggle('is-click-through', Boolean(s.clickThrough));
  btnLock.innerHTML = s.locked ? ICONS.lockClosed : ICONS.lockOpen;

  calendarHidden = Boolean(s.calendarHidden);
  applyCalendarVisibility();

  timerState.muted = s.soundEnabled === false;

  const focusOn = s.focusMode !== false;
  btnFocusMode.classList.toggle('is-on', focusOn);
  focusModeLabel.textContent = focusOn ? 'Foco' : 'Pausado';
  focusPausedBanner.classList.toggle('is-hidden', focusOn);
  todoList.classList.toggle('is-focus-paused', !focusOn);

  applyVisualSettings(s);
  syncSettingsControls(s);

  updateClockAndCheckMidnight();
  renderAll();
}

// Eventos dos controles de configurações
setTheme.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ theme: setTheme.value });
});

setAccentSwatches.querySelectorAll('.swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    window.widgetAPI.updateSettings({ accentColor: btn.dataset.color });
  });
});

setAccentColor.addEventListener('input', () => {
  window.widgetAPI.updateSettings({ accentColor: setAccentColor.value });
});

setOpacity.addEventListener('input', () => {
  const val = Number(setOpacity.value);
  setOpacityVal.textContent = `${val}%`;
  shell.style.setProperty('--bg-opacity', String(val / 100));
});

setOpacity.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ bgOpacity: Number(setOpacity.value) });
});

setRadius.addEventListener('input', () => {
  const val = Number(setRadius.value);
  setRadiusVal.textContent = `${val}px`;
  shell.style.setProperty('--radius', `${val}px`);
});

setRadius.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ borderRadius: Number(setRadius.value) });
});

setFontSize.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ fontSize: setFontSize.value });
});

setCompact.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ compactMode: setCompact.checked });
});

setWeekStart.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ weekStartsOn: Number(setWeekStart.value) });
});

setWeekNumbers.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ showWeekNumbers: setWeekNumbers.checked });
});

setHolidays.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ showHolidays: setHolidays.checked });
});

setClockSeconds.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ showSeconds: setClockSeconds.checked });
});

setClock24h.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ clock24h: setClock24h.checked });
});

setAlwaysOnTop.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ alwaysOnTop: setAlwaysOnTop.checked });
});

setLocked.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ locked: setLocked.checked });
});

setClickThrough.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ clickThrough: setClickThrough.checked });
});

setAutoStart.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ autoStart: setAutoStart.checked });
});

setSoundEnabled.addEventListener('change', () => {
  window.widgetAPI.updateSettings({ soundEnabled: setSoundEnabled.checked });
});

function toggleFocusMode(nextValue) {
  const target =
    typeof nextValue === 'boolean'
      ? nextValue
      : currentSettings.focusMode === false;

  if (!target && timerState.running) {
    stopTimerInterval();
    persistTasks();
    renderTimerUI();
  }
  window.widgetAPI.updateSettings({ focusMode: target });
}

btnFocusMode.addEventListener('click', () => toggleFocusMode());
btnResumeFocus.addEventListener('click', () => toggleFocusMode(true));
setFocusMode.addEventListener('change', () => toggleFocusMode(setFocusMode.checked));

// Botões de Backup e Reset
btnExportBackup.addEventListener('click', async () => {
  const res = await window.widgetAPI.exportBackup();
  if (res.canceled) return;
  if (res.ok) {
    showBackupFeedback('Backup exportado com sucesso!');
  } else {
    showBackupFeedback(`Erro ao exportar: ${res.error}`, true);
  }
});

btnImportBackup.addEventListener('click', async () => {
  const res = await window.widgetAPI.importBackup();
  if (res.canceled) return;
  if (res.ok) {
    tasks = res.tasks;
    categories = res.categories;
    renderCategorySelect();
    renderSettings(res.settings);
    showBackupFeedback('Backup importado! Suas rotinas e ajustes foram restaurados.');
  } else {
    showBackupFeedback(res.error || 'Erro ao importar backup.', true);
  }
});

btnOpenDataFolder.addEventListener('click', () => {
  window.widgetAPI.openDataFolder();
});

btnResetAppearance.addEventListener('click', () => {
  window.widgetAPI.updateSettings({
    theme: 'dark',
    accentColor: '#6366f1',
    bgOpacity: 90,
    borderRadius: 16,
    fontSize: 'normal',
    compactMode: false
  });
  showBackupFeedback('Aparência restaurada para o padrão.');
});

// Controles da barra superior
btnLock.addEventListener('click', () => {
  window.widgetAPI.updateSettings({ locked: !currentSettings.locked });
});

btnHide.addEventListener('click', () => {
  window.widgetAPI.hide();
});

btnQuit.addEventListener('click', async () => {
  if (timerState.running) {
    stopTimerInterval();
    await persistTasks();
  }
  window.widgetAPI.quit();
});

window.widgetAPI.onSettingsUpdated(renderSettings);

// --- Inicialização ---

async function init() {
  const [loadedSettings, loadedTasks, loadedCategories] = await Promise.all([
    window.widgetAPI.getSettings(),
    window.widgetAPI.getTasks(),
    window.widgetAPI.getCategories()
  ]);

  tasks = loadedTasks;
  categories = loadedCategories;
  renderCategorySelect();
  renderSettings(loadedSettings);

  setInterval(updateClockAndCheckMidnight, 1000);
}
// Passar meses com o scroll do mouse em cima do calendário
let lastCalendarWheel = 0;

calendarExpanded.addEventListener(
  'wheel',
  (e) => {
    if (e.deltaY === 0) return;
    e.preventDefault();

    // Pequena trava para não pular vários meses de uma vez (principalmente em touchpad)
    const now = Date.now();
    if (now - lastCalendarWheel < 140) return;
    lastCalendarWheel = now;

    if (e.deltaY > 0) {
      // Rolar para baixo: próximo mês
      viewMonth++;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
      }
    } else {
      // Rolar para cima: mês anterior
      viewMonth--;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
      }
    }

    renderCalendar();
  },
  { passive: false }
);
init();