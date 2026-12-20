import type { HijriDateValue } from '../types';

const hijriMonthNames = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah',
];

export function formatHijriDate(date: HijriDateValue): string {
  return `${date.day} ${date.monthName} ${date.year} AH`;
}

export function addHijriDays(
  date: HijriDateValue,
  daysToAdd: number,
): HijriDateValue {
  let day = date.day;
  let month = date.month;
  let year = date.year;
  let remaining = Math.trunc(daysToAdd);

  while (remaining > 0) {
    const daysInMonth = getDaysInHijriMonth(month, year);
    if (day >= daysInMonth) {
      remaining -= 1;
      day = 1;
      if (month === 12) {
        month = 1;
        year += 1;
      } else {
        month += 1;
      }
      continue;
    }
    const availableDays = daysInMonth - day;
    if (remaining <= availableDays) {
      day += remaining;
      remaining = 0;
    } else {
      remaining -= availableDays + 1;
      day = 1;
      if (month === 12) {
        month = 1;
        year += 1;
      } else {
        month += 1;
      }
    }
  }

  while (remaining < 0) {
    if (day + remaining >= 1) {
      day += remaining;
      remaining = 0;
    } else {
      remaining += day;
      if (month === 1) {
        month = 12;
        year -= 1;
      } else {
        month -= 1;
      }
      day = getDaysInHijriMonth(month, year);
    }
  }

  return {
    day,
    month,
    monthName:
      month === date.month
        ? date.monthName
        : hijriMonthNames[month - 1],
    year,
  };
}

export function getGregorianDateKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function getDayDifference(from: string, to: string): number | null {
  const fromDate = parseGregorianDateKey(from);
  const toDate = parseGregorianDateKey(to);
  if (!fromDate || !toDate) return null;
  return Math.round((toDate.getTime() - fromDate.getTime()) / 86_400_000);
}

export function isHijriDateValue(value: unknown): value is HijriDateValue {
  if (typeof value !== 'object' || value === null) return false;
  const date = value as Partial<HijriDateValue>;
  return (
    Number.isInteger(date.day) &&
    (date.day ?? 0) >= 1 &&
    (date.day ?? 0) <= 30 &&
    Number.isInteger(date.month) &&
    (date.month ?? 0) >= 1 &&
    (date.month ?? 0) <= 12 &&
    typeof date.monthName === 'string' &&
    date.monthName.length > 0 &&
    Number.isInteger(date.year) &&
    (date.year ?? 0) >= 1
  );
}

function getDaysInHijriMonth(month: number, year: number): number {
  if (month === 12) return isHijriLeapYear(year) ? 30 : 29;
  return month % 2 === 1 ? 30 : 29;
}

function isHijriLeapYear(year: number): boolean {
  return ((11 * year + 14) % 30) < 11;
}

function parseGregorianDateKey(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}
