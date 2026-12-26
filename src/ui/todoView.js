import { parseDateKey } from '../core/calendar.js';
import { getHolidayName } from '../core/holidays.js';
import { getTasksForDate } from '../core/tasks.js';

const fullDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
});

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function createTodoView(
  container,
  { onAddTask, onToggleTask, onExtendTask, onDeleteTask }
) {
  let activeDate = '';

  container.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-form="quick-add"]');
    if (!form) return;
    e.preventDefault();

    const fd = new FormData(form);
    const title = String(fd.get('title') ?? '').trim();
    if (!title) return;

    onAddTask({
      title,
      date: activeDate,
      startTime: String(fd.get('startTime') ?? ''),
      endTime: String(fd.get('endTime') ?? ''),
      categoryId: String(fd.get('categoryId') ?? '') || null,
      recurrence: { type: 'once', daysOfWeek: [] },
    });

    form.reset();
  });

  container.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;

    const { action, id, minutes } = el.dataset;
    if (action === 'toggle-task' && id) {
      onToggleTask(id, activeDate);
    } else if (action === 'extend-task' && id) {
      onExtendTask(id, Number(minutes), activeDate);
    } else if (action === 'delete-task' && id) {
      onDeleteTask(id);
    }
  });

  function render({ selectedDate, tasks, categories }) {
    activeDate = selectedDate;
    const activeCategories = categories.filter((c) => !c.deletedAt);
    const categoryMap = new Map(activeCategories.map((c) => [c.id, c]));
    const dayTasks = getTasksForDate(tasks, selectedDate);
    const holiday = getHolidayName(selectedDate);
    const formattedDate = fullDateFormatter.format(parseDateKey(selectedDate));

    const categoryOptions = activeCategories
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
      .join('');

    const listHtml =
      dayTasks.length === 0
        ? `<div class="empty-state">Nenhuma rotina para este dia.</div>`
        : dayTasks
            .map((task) => {
              const done = task.completedDates.includes(selectedDate);
              const cat = categoryMap.get(task.categoryId);
              const borderColor = cat?.color ?? 'var(--accent)';
              const hasTime = task.startTime && task.endTime;
              const timeLabel = hasTime
                ? `${task.startTime} - ${task.endTime}`
                : task.startTime || '';

              return `
                <article class="task-card ${done ? 'is-done' : ''}" style="border-left-color:${borderColor}">
                  <div class="task-main">
                    <input
                      type="checkbox"
                      ${done ? 'checked' : ''}
                      data-action="toggle-task"
                      data-id="${escapeHtml(task.id)}"
                    />
                    <span class="task-title">${escapeHtml(task.title)}</span>
                    ${timeLabel ? `<span class="task-time">${escapeHtml(timeLabel)}</span>` : ''}
                  </div>
                  <div class="task-actions">
                    <div class="cascade-group">
                      ${
                        hasTime
                          ? `
                            <button type="button" class="chip-btn" data-action="extend-task" data-id="${escapeHtml(task.id)}" data-minutes="5">+5m</button>
                            <button type="button" class="chip-btn" data-action="extend-task" data-id="${escapeHtml(task.id)}" data-minutes="10">+10m</button>
                            <button type="button" class="chip-btn" data-action="extend-task" data-id="${escapeHtml(task.id)}" data-minutes="15">+15m</button>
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
        ${holiday ? `<span class="holiday-badge">${escapeHtml(holiday)}</span>` : ''}
      </div>

      <form class="quick-add" data-form="quick-add">
        <input class="input" name="title" placeholder="Nova rotina..." autocomplete="off" required />
        <button type="submit" class="btn-primary">+</button>
        <div class="quick-add-row">
          <input class="input" type="time" name="startTime" aria-label="Início" />
          <input class="input" type="time" name="endTime" aria-label="Fim" />
          <select class="input" name="categoryId" aria-label="Categoria">
            <option value="">Sem categoria</option>
            ${categoryOptions}
          </select>
        </div>
      </form>

      <div class="task-list">${listHtml}</div>
    `;
  }

  return { render };
}