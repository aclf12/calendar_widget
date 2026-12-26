import { buildMonthGrid, shiftMonth } from '../core/calendar.js';
import { getTasksForDate } from '../core/tasks.js';

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const monthFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
});

export function createCalendarView(container, { onSelectDate, onChangeMonth, onGoToday }) {
  let currentYear = new Date().getFullYear();
  let currentMonth = new Date().getMonth();
  let lastWheelAt = 0;

  container.addEventListener('click', (e) => {
    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;

    const { action, date } = actionEl.dataset;
    if (action === 'prev-month') {
      const next = shiftMonth(currentYear, currentMonth, -1);
      onChangeMonth(next.year, next.month);
    } else if (action === 'next-month') {
      const next = shiftMonth(currentYear, currentMonth, 1);
      onChangeMonth(next.year, next.month);
    } else if (action === 'today') {
      onGoToday();
    } else if (action === 'select-day' && date) {
      onSelectDate(date);
    }
  });

  // Scroll do mouse para passar os meses com trava anti-pulo
  container.addEventListener(
    'wheel',
    (e) => {
      if (e.deltaY === 0) return;
      e.preventDefault();

      const now = Date.now();
      if (now - lastWheelAt < 140) return;
      lastWheelAt = now;

      const delta = e.deltaY > 0 ? 1 : -1;
      const next = shiftMonth(currentYear, currentMonth, delta);
      onChangeMonth(next.year, next.month);
    },
    { passive: false }
  );

  function render({ year, month, selectedDate, tasks, categories, showWeekNumbers }) {
    currentYear = year;
    currentMonth = month;

    const cells = buildMonthGrid(year, month);
    const categoryColors = new Map(categories.map((c) => [c.id, c.color]));
    const label = monthFormatter.format(new Date(year, month, 1));

    const headerCols = showWeekNumbers
      ? `<div class="cal-weekday">S</div>` +
        WEEKDAYS.map((d) => `<div class="cal-weekday">${d}</div>`).join('')
      : WEEKDAYS.map((d) => `<div class="cal-weekday">${d}</div>`).join('');

    let bodyHtml = '';
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];

      if (showWeekNumbers && i % 7 === 0) {
        bodyHtml += `<div class="cal-week-num">${cell.weekNumber}</div>`;
      }

      const dayTasks = getTasksForDate(tasks, cell.dateKey);
      const dots = dayTasks
        .slice(0, 3)
        .map((t) => {
          const color = categoryColors.get(t.categoryId) ?? 'var(--accent)';
          return `<span class="cal-dot" style="background:${color}"></span>`;
        })
        .join('');

      const classes = [
        'cal-day',
        !cell.inCurrentMonth && 'is-outside',
        cell.isToday && 'is-today',
        cell.dateKey === selectedDate && 'is-selected',
        cell.holiday && 'has-holiday',
      ]
        .filter(Boolean)
        .join(' ');

      const tooltip = cell.holiday ? `title="${cell.holiday}"` : '';

      bodyHtml += `
        <button type="button" class="${classes}" data-action="select-day" data-date="${cell.dateKey}" ${tooltip}>
          <span>${cell.day}</span>
          <span class="cal-dots">${dots}</span>
        </button>
      `;
    }

    container.innerHTML = `
      <div class="cal-header">
        <span class="cal-month-label">${label}</span>
        <div class="cal-nav">
          <button type="button" class="icon-btn" data-action="today">Hoje</button>
          <button type="button" class="icon-btn" data-action="prev-month" aria-label="Mês anterior">‹</button>
          <button type="button" class="icon-btn" data-action="next-month" aria-label="Próximo mês">›</button>
        </div>
      </div>
      <div class="cal-grid ${showWeekNumbers ? 'with-weeks' : ''}">
        ${headerCols}
        ${bodyHtml}
      </div>
    `;
  }

  return { render };
}