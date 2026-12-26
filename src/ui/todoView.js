import { formatDateKey, parseDateKey } from '../core/calendar.js';
import { getHolidayName } from '../core/holidays.js';
import {
  getAllActiveTasks,
  getTaskActionDate,
  getTasksForDate,
  isTaskCompleted,
} from '../core/tasks.js';

const WEEKDAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const fullDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
});

const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
});

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatShortDate(dateKey) {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return '';
  return shortDateFormatter.format(parseDateKey(dateKey));
}

function formatRecurrenceLabel(rec) {
  if (!rec || rec.type === 'once') return '';
  if (rec.type === 'daily') return 'Diária';
  if (rec.type === 'weekdays') return 'Seg–Sex';
  if (rec.type === 'monthly') return 'Mensal';
  if (rec.type === 'custom' && Array.isArray(rec.daysOfWeek) && rec.daysOfWeek.length > 0) {
    return [...rec.daysOfWeek]
      .sort((a, b) => a - b)
      .map((d) => WEEKDAY_LABELS[d])
      .filter(Boolean)
      .join(', ');
  }
  return '';
}

function getDateBadge(task, todayKey, done) {
  const recType = task.recurrence?.type ?? 'once';
  const shortDate = formatShortDate(task.date);

  if (recType !== 'once') {
    if (task.date && task.date > todayKey && shortDate) {
      return { text: `📅 A partir de ${shortDate}`, className: 'is-future' };
    }
    return null;
  }

  if (!task.date || !shortDate) {
    return { text: 'Sem data', className: 'is-future' };
  }

  if (task.date === todayKey) {
    return { text: `Hoje • ${shortDate}`, className: 'is-today' };
  }

  if (task.date < todayKey) {
    return done
      ? { text: `✓ ${shortDate}`, className: 'is-done' }
      : { text: `⚠ Atrasada • ${shortDate}`, className: 'is-overdue' };
  }

  return { text: `📅 ${shortDate}`, className: 'is-future' };
}

export function createTodoView(
  container,
  { onAddTask, onToggleTask, onToggleFocus, onExtendTask, onDeleteTask }
) {
  let activeDate = '';
  let activeFilter = 'all'; // 'all' | 'pending' | 'completed'
  let activeScope = 'all'; // 'all' (todas as datas) | 'day' (somente dia selecionado)
  let lastProps = null;

  container.addEventListener('change', (e) => {
    if (!e.target.matches('[name="recurrence"]')) return;
    const form = e.target.closest('form');
    const picker = form?.querySelector('[data-days-picker]');
    if (!picker) return;
    picker.classList.toggle('is-hidden', e.target.value !== 'custom');
  });

  container.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-form="quick-add"]');
    if (!form) return;
    e.preventDefault();

    const fd = new FormData(form);
    const title = String(fd.get('title') ?? '').trim();
    if (!title) return;

    const recType = String(fd.get('recurrence') ?? 'once');
    let daysOfWeek = fd.getAll('daysOfWeek').map(Number);

    if (recType === 'custom' && daysOfWeek.length === 0) {
      daysOfWeek = [parseDateKey(activeDate).getDay()];
    }

    onAddTask({
      title,
      date: activeDate,
      startTime: String(fd.get('startTime') ?? ''),
      endTime: String(fd.get('endTime') ?? ''),
      categoryId: String(fd.get('categoryId') ?? '') || null,
      focusAlert: fd.get('focusAlert') === 'on',
      recurrence: {
        type: recType,
        daysOfWeek: recType === 'custom' ? daysOfWeek : [],
      },
    });

    form.reset();
    form.querySelector('[data-days-picker]')?.classList.add('is-hidden');
  });

  container.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;

    const { action, id, minutes, filter, date } = el.dataset;
    if (action === 'set-filter' && filter) {
      activeFilter = filter;
      if (lastProps) render(lastProps);
    } else if (action === 'toggle-scope') {
      activeScope = activeScope === 'all' ? 'day' : 'all';
      if (lastProps) render(lastProps);
    } else if (action === 'toggle-task' && id) {
      onToggleTask(id, date || activeDate);
    } else if (action === 'toggle-focus' && id) {
      onToggleFocus?.(id);
    } else if (action === 'extend-task' && id) {
      onExtendTask(id, Number(minutes), date || activeDate);
    } else if (action === 'delete-task' && id) {
      onDeleteTask(id);
    }
  });

  function render(props) {
    lastProps = props;
    const { selectedDate, tasks, categories } = props;
    activeDate = selectedDate;

    const todayKey = formatDateKey(new Date());
    const activeCategories = categories.filter((c) => !c.deletedAt);
    const categoryMap = new Map(activeCategories.map((c) => [c.id, c]));
    const visibleTasks =
      activeScope === 'all'
        ? getAllActiveTasks(tasks, todayKey)
        : getTasksForDate(tasks, selectedDate);

    const holiday = getHolidayName(selectedDate);
    const formattedDate = fullDateFormatter.format(parseDateKey(selectedDate));

    const totalCount = visibleTasks.length;
    const completedCount = visibleTasks.filter((t) => isTaskCompleted(t, selectedDate)).length;
    const pendingCount = totalCount - completedCount;

    const filteredTasks = visibleTasks.filter((task) => {
      const done = isTaskCompleted(task, selectedDate);
      if (activeFilter === 'pending') return !done;
      if (activeFilter === 'completed') return done;
      return true;
    });

    const scopeSuffix = activeScope === 'all' ? '' : ' neste dia';
    const emptyMessage =
      totalCount === 0
        ? activeScope === 'all'
          ? 'Nenhuma rotina cadastrada.'
          : 'Nenhuma rotina para este dia.'
        : activeFilter === 'pending'
          ? `Todas as rotinas${scopeSuffix} foram concluídas!`
          : activeFilter === 'completed'
            ? `Nenhuma rotina concluída${scopeSuffix}.`
            : 'Nenhuma rotina encontrada.';

    const categoryOptions = activeCategories
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
      .join('');

    const weekdayCheckboxes = WEEKDAY_LABELS.map(
      (label, index) => `
        <label class="weekday-chip">
          <input type="checkbox" name="daysOfWeek" value="${index}" />
          <span>${label}</span>
        </label>
      `
    ).join('');

    const listHtml =
      filteredTasks.length === 0
        ? `<div class="empty-state">${emptyMessage}</div>`
        : filteredTasks
            .map((task) => {
              const actionDate = getTaskActionDate(task, selectedDate);
              const done = isTaskCompleted(task, selectedDate);
              const cat = categoryMap.get(task.categoryId);
              const borderColor = cat?.color ?? 'var(--accent)';
              const hasTime = task.startTime && task.endTime;
              const timeLabel = hasTime
                ? `${task.startTime} - ${task.endTime}`
                : task.startTime || task.endTime || '';
              const recLabel = formatRecurrenceLabel(task.recurrence);
              const dateBadge = getDateBadge(task, todayKey, done);
              const focusActive = Boolean(task.focusAlert);
              const focusTitle = task.endTime
                ? focusActive
                  ? `Alerta ativo para ${task.endTime} (clique para desativar)`
                  : `Ativar alerta de término às ${task.endTime}`
                : 'Defina um horário de fim para disparar o alerta';

              const metaParts = [];
              if (dateBadge) {
                metaParts.push(
                  `<span class="task-date-badge ${dateBadge.className}">${escapeHtml(dateBadge.text)}</span>`
                );
              }
              if (recLabel) {
                metaParts.push(`<span class="task-rec-badge">↻ ${escapeHtml(recLabel)}</span>`);
              }

              return `
                <article class="task-card ${done ? 'is-done' : ''}" style="border-left-color:${borderColor}">
                  <div class="task-main">
                    <input
                      type="checkbox"
                      ${done ? 'checked' : ''}
                      data-action="toggle-task"
                      data-id="${escapeHtml(task.id)}"
                      data-date="${escapeHtml(actionDate)}"
                    />
                    <span class="task-title">${escapeHtml(task.title)}</span>
                    ${timeLabel ? `<span class="task-time">${escapeHtml(timeLabel)}</span>` : ''}
                  </div>
                  ${metaParts.length > 0 ? `<div class="task-meta">${metaParts.join('')}</div>` : ''}
                  <div class="task-actions">
                    <div class="cascade-group">
                      <button
                        type="button"
                        class="chip-btn ${focusActive ? 'is-selected' : ''}"
                        data-action="toggle-focus"
                        data-id="${escapeHtml(task.id)}"
                        title="${escapeHtml(focusTitle)}"
                      >
                        ${focusActive ? '🎯 Foco ativo' : '🎯 Foco'}
                      </button>
                      ${
                        hasTime
                          ? `
                            <button type="button" class="chip-btn" data-action="extend-task" data-id="${escapeHtml(task.id)}" data-date="${escapeHtml(actionDate)}" data-minutes="5">+5m</button>
                            <button type="button" class="chip-btn" data-action="extend-task" data-id="${escapeHtml(task.id)}" data-date="${escapeHtml(actionDate)}" data-minutes="10">+10m</button>
                            <button type="button" class="chip-btn" data-action="extend-task" data-id="${escapeHtml(task.id)}" data-date="${escapeHtml(actionDate)}" data-minutes="15">+15m</button>
                          `
                          : ''
                      }
                    </div>
                    <button type="button" class="chip-btn danger" data-action="delete-task" data-id="${escapeHtml(task.id)}">Excluir</button>
                  </div>
                </article>
              `;
            })
            .join('');

    container.innerHTML = `
      <div class="todo-header">
        <span class="todo-date-title">${formattedDate}</span>
        <div class="todo-header-right">
          ${holiday ? `<span class="holiday-badge">${escapeHtml(holiday)}</span>` : ''}
          <button
            type="button"
            class="chip-btn scope-toggle ${activeScope === 'all' ? 'is-selected' : ''}"
            data-action="toggle-scope"
            title="${activeScope === 'all' ? 'Mostrando rotinas de todas as datas (clique para filtrar só este dia)' : 'Mostrando apenas este dia (clique para ver todas as datas)'}"
          >
            ${activeScope === 'all' ? 'Todas as datas' : 'Só este dia'}
          </button>
        </div>
      </div>

      <form class="quick-add" data-form="quick-add">
        <input class="input" name="title" placeholder="Nova rotina..." autocomplete="off" required />
        <button type="submit" class="btn-primary">+</button>

        <div class="quick-add-row">
          <input class="input" type="time" name="startTime" aria-label="Início" title="Horário de início" />
          <input class="input" type="time" name="endTime" aria-label="Fim" title="Horário de fim" />
          <select class="input" name="categoryId" aria-label="Categoria">
            <option value="">Sem categoria</option>
            ${categoryOptions}
          </select>
          <select class="input" name="recurrence" aria-label="Repetição">
            <option value="once">Uma vez</option>
            <option value="daily">Diária</option>
            <option value="weekdays">Seg–Sex</option>
            <option value="custom">Escolher dias</option>
            <option value="monthly">Mensal</option>
          </select>
        </div>

        <label class="focus-toggle">
          <input type="checkbox" name="focusAlert" />
          <span>🎯 Foco — avisar quando o horário terminar</span>
        </label>

        <div class="weekday-picker is-hidden" data-days-picker>
          ${weekdayCheckboxes}
        </div>
      </form>

      <div class="task-filters" role="tablist" aria-label="Filtrar rotinas">
        <button type="button" class="filter-tab ${activeFilter === 'all' ? 'is-active' : ''}" data-action="set-filter" data-filter="all">
          Todas <span class="filter-count">${totalCount}</span>
        </button>
        <button type="button" class="filter-tab ${activeFilter === 'pending' ? 'is-active' : ''}" data-action="set-filter" data-filter="pending">
          Pendentes <span class="filter-count">${pendingCount}</span>
        </button>
        <button type="button" class="filter-tab ${activeFilter === 'completed' ? 'is-active' : ''}" data-action="set-filter" data-filter="completed">
          Concluídas <span class="filter-count">${completedCount}</span>
        </button>
      </div>

      <div class="task-list">${listHtml}</div>
    `;
  }

  return { render };
}