function pad(n) {
  return String(n).padStart(2, '0');
}

function toKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

// Algoritmo de Meeus/Jones/Butcher para calcular a Páscoa gregoriana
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

const holidayCache = new Map();

export function getBrazilianHolidays(year) {
  if (holidayCache.has(year)) return holidayCache.get(year);

  const easter = getEasterDate(year);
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
    [toKey(addDays(easter, -47))]: 'Carnaval',
    [toKey(addDays(easter, -2))]: 'Sexta-feira Santa',
    [toKey(easter)]: 'Páscoa',
    [toKey(addDays(easter, 60))]: 'Corpus Christi',
  };

  holidayCache.set(year, map);
  return map;
}

export function getHolidayName(dateKey) {
  const year = Number(dateKey.slice(0, 4));
  return getBrazilianHolidays(year)[dateKey] ?? null;
}