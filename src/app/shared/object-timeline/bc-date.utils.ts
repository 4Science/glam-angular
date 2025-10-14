export function parseBCDate(bcDate: string): number | null {
  if (!bcDate) {return null;}

  const isBC = bcDate.startsWith('-');
  const normalized = isBC ? bcDate.slice(1) : bcDate;
  const parts = normalized.split('-');
  if (parts.length !== 1 && parts.length !== 3) {return null;}

  const toInt = (s: string) => Number.isFinite(+s) ? parseInt(s, 10) : NaN;
  const yearAbs = toInt(parts[0]);
  const month = parts.length === 3 ? toInt(parts[1]) : 1;
  const day = parts.length === 3 ? toInt(parts[2]) : 1;

  if (!Number.isFinite(yearAbs) || !Number.isFinite(month) || !Number.isFinite(day)) {return null;}
  if (yearAbs === 0) {return null;} // no year 0
  if (month < 1 || month > 12) {return null;}

  // Convert to astronomical year (… -1, 0, 1, 2, …) where 1 BCE => 0
  const y = isBC ? (1 - yearAbs) : yearAbs;

  const monthLengths = (yy: number) => [31, (isLeapYear(yy) ? 29 : 28), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const ml = monthLengths(y);
  if (day < 1 || day > ml[month - 1]) {return null;}

  // Day-of-year starting at 1
  let doy = day;
  for (let m = 1; m < month; m++) {doy += ml[m - 1];}

  // Ordinal (days since 0001-01-01 with that day as 0)
  // Formula works for astronomical years (including y <= 0)
  const y1 = y - 1;
  const daysBeforeYear = 365 * y1 + Math.floor(y1 / 4) - Math.floor(y1 / 100) + Math.floor(y1 / 400);
  return daysBeforeYear + (doy - 1);
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0) && ((year % 100) !== 0 || (year % 400) === 0);
}

export function formatBCDateFromOffset(offset: number): string | null {
  if (!Number.isFinite(offset)) {return null;}
  const n = Math.trunc(offset);

  const monthLengths = (yy: number) => [31, (isLeapYear(yy) ? 29 : 28), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const daysBeforeYear = (yy: number) => {
    const y1 = yy - 1;
    return 365 * y1 + Math.floor(y1 / 4) - Math.floor(y1 / 100) + Math.floor(y1 / 400);
  };

  // Rough year guess, then adjust to find exact year such that
  // daysBeforeYear(y) <= n < daysBeforeYear(y+1)
  let y = Math.floor(n / 365) + 1; // works for negative as well
  while (n < daysBeforeYear(y)) {y--;}
  while (n >= daysBeforeYear(y + 1)) {y++;}

  // Day-of-year index starting at 0
  let doy0 = n - daysBeforeYear(y);

  // Derive month/day
  const ml = monthLengths(y);
  let month = 1;
  for (; month <= 12; month++) {
    if (doy0 < ml[month - 1]) {break;}
    doy0 -= ml[month - 1];
  }
  const day = doy0 + 1;

  // Convert astronomical year to BCE/CE string with no year 0
  const isBC = y <= 0;
  const yearAbs = isBC ? (1 - y) : y;
  const pad2 = (num: number) => (num < 10 ? '0' + num : String(num));
  const padYear = (num: number) => String(Math.abs(num)).padStart(4, '0');

  return (isBC ? '-' : '') + `${padYear(yearAbs)}-${pad2(month)}-${pad2(day)}`;
}

export function formatBCDate(offset: number | null | undefined): string | null {
  if (offset === null || offset === undefined || !Number.isFinite(offset)) {return null;}
  return formatBCDateFromOffset(offset as number);
}


export function monthShortFromOffset(offset: number): string {
  const s = formatBCDateFromOffset(offset) || '0001-01-01';
  const mm = parseInt(s.substring(s.length - 5, s.length - 3), 10);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[Math.max(1, Math.min(12, mm)) - 1];
}

export function yearStringFromOffset(offset: number): string {
  const s = formatBCDateFromOffset(offset) || '0001-01-01';
  const isBC = s.startsWith('-');
  const year = (isBC ? s.substring(1, 5) : s.substring(0, 4))?.replace(/^0+/, '');
  return year + (isBC ? ' B.C.' : '');
}

export function monthYearLabel(offset: number): string {
  return `${monthShortFromOffset(offset)} ${yearStringFromOffset(offset)}`;
}

export function labelForNextMonth(offset: number): string {
  const s = formatBCDateFromOffset(offset) || '0001-01-01';
  const isBC = s.startsWith('-');
  const yStr = isBC ? s.substring(1, 5) : s.substring(0, 4);
  const mStr = s.substring(s.length - 5, s.length - 3);
  let yAbs = parseInt(yStr, 10);
  let m = parseInt(mStr, 10);
  m += 1;
  if (m === 13) {
    m = 1;
    // increment astronomical year then convert back to BCE/CE string
    // astronomical y = isBC ? 1 - yAbs : yAbs; increment y then convert back
    let yAstr = isBC ? (1 - yAbs) : yAbs;
    yAstr += 1;
    const backIsBC = yAstr <= 0;
    yAbs = backIsBC ? (1 - yAstr) : yAstr;
    // set isBC for string conversion
    const newIsBC = backIsBC;
    const mm = m.toString().padStart(2, '0');
    const target = (newIsBC ? '-' : '') + `${yAbs.toString().padStart(4, '0')}-${mm}-01`;
    const off = parseBCDate(target);
    return monthYearLabel(off ?? offset);
  } else {
    const mm = m.toString().padStart(2, '0');
    const target = (isBC ? '-' : '') + `${yAbs.toString().padStart(4, '0')}-${mm}-01`;
    const off = parseBCDate(target);
    return monthYearLabel(off ?? offset);
  }
}
