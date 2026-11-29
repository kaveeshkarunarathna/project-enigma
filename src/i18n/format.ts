/**
 * Numbers, dates and times in the reader's language.
 *
 * English keeps Stellibria's own house style ("Thursday 19 November",
 * "9:30 PM"), written by hand so it is the same on every phone. Other
 * languages use Intl, which Hermes ships on Android and iOS; if a locale is
 * missing on a device the helpers fall back to English rather than throw.
 */
import { currentLanguage } from './index';

const EN_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function isEnglish(): boolean {
  return currentLanguage().code === 'en';
}

function intl(date: Date, options: Intl.DateTimeFormatOptions): string {
  try {
    return new Intl.DateTimeFormat(currentLanguage().intl, options).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-GB', options).format(date);
  }
}

/** A whole number with the language's grouping: 1,234. Digits stay Western Arabic. */
export function formatNumber(n: number): string {
  if (isEnglish()) return n.toLocaleString('en-US');
  try {
    return new Intl.NumberFormat(currentLanguage().intl, { numberingSystem: 'latn' }).format(n);
  } catch {
    return n.toLocaleString('en-US');
  }
}

/** Month name alone, 0 = January. */
export function formatMonth(month: number): string {
  return isEnglish() ? EN_MONTHS[month] : intl(new Date(2024, month, 1), { month: 'long' });
}

/** "November 2026". */
export function formatMonthYear(year: number, month: number): string {
  return isEnglish()
    ? `${EN_MONTHS[month]} ${year}`
    : intl(new Date(year, month, 1), { month: 'long', year: 'numeric' });
}

/** "Thursday 19 November", plus the year when asked. */
export function formatNightDate(date: Date, withYear: boolean): string {
  if (isEnglish()) {
    const base = `${EN_WEEKDAYS[date.getDay()]} ${date.getDate()} ${EN_MONTHS[date.getMonth()]}`;
    return withYear ? `${base} ${date.getFullYear()}` : base;
  }
  return intl(date, { weekday: 'long', day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}) });
}

/** "Thu 19 Nov", short, for lists. */
export function formatShortDate(date: Date): string {
  if (isEnglish()) {
    return `${EN_WEEKDAYS[date.getDay()].slice(0, 3)} ${date.getDate()} ${EN_MONTHS[date.getMonth()].slice(0, 3)}`;
  }
  return intl(date, { weekday: 'short', day: 'numeric', month: 'short' });
}

/** "9:30 PM" in English (and "9 PM" on the hour when `dropZeroMinutes`); the language's clock otherwise. */
export function formatClock(hour: number, minute: number, dropZeroMinutes = false): string {
  if (isEnglish()) {
    const h = hour % 12 || 12;
    const suffix = hour < 12 ? 'AM' : 'PM';
    if (dropZeroMinutes && minute === 0) return `${h} ${suffix}`;
    return `${h}:${minute < 10 ? `0${minute}` : minute} ${suffix}`;
  }
  return intl(new Date(2024, 0, 1, hour, minute), { hour: 'numeric', minute: '2-digit' });
}

/** One-letter weekday for the week strip. */
export function formatWeekdayInitial(date: Date): string {
  return isEnglish() ? EN_WEEKDAYS[date.getDay()][0] : intl(date, { weekday: 'narrow' });
}

/** "Nov 2026", short. */
export function formatShortMonthYear(year: number, month: number): string {
  return isEnglish()
    ? `${EN_MONTHS[month].slice(0, 3)} ${year}`
    : intl(new Date(year, month, 1), { month: 'short', year: 'numeric' });
}

/** Weekday name alone: "Thursday". */
export function formatWeekday(date: Date): string {
  return isEnglish() ? EN_WEEKDAYS[date.getDay()] : intl(date, { weekday: 'long' });
}

/** "19 November". */
export function formatDayMonth(date: Date): string {
  return isEnglish() ? `${date.getDate()} ${EN_MONTHS[date.getMonth()]}` : intl(date, { day: 'numeric', month: 'long' });
}
