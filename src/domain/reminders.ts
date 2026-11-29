import { t } from '@/i18n';
import { formatClock } from '@/i18n/format';

/**
 * Gentle reminders. One quiet note at the reader's chosen evening time.
 * There is no streak talk and no guilt, and no note on a night when the
 * reader has already read. Notes are scheduled a week ahead on the phone
 * and planned again whenever the app opens or a session is logged.
 */

export const REMINDER_TIMES = ['19:00', '20:00', '21:00', '22:00'] as const;

/** How many reminder lines there are (`reminders.line1`...). */
export const REMINDER_LINE_COUNT = 7;

/** Written in advance, in the app's voice and the reader's language. Chosen by date, so they vary. */
export function reminderLines(): string[] {
  return Array.from({ length: REMINDER_LINE_COUNT }, (_, i) => t(`reminders.line${i + 1}` as 'reminders.line1'));
}

export function parseTime(hhmm: string): { hour: number; minute: number } | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

/** "21:00" as "9 PM", "21:30" as "9:30 PM". */
export function formatTime(hhmm: string): string {
  const t = parseTime(hhmm);
  if (!t) return hhmm;
  return formatClock(t.hour, t.minute, true);
}

export type PlannedReminder = { date: Date; body: string };

/**
 * The reminders to schedule from `now`: one a day at `time` for `days` days.
 * Today's is left out when its time has passed or the reader already read
 * tonight.
 */
export function planReminders(
  now: Date,
  time: string,
  { readTonight, days = 7 }: { readTonight: boolean; days?: number },
): PlannedReminder[] {
  const t = parseTime(time);
  if (!t) return [];
  const plan: PlannedReminder[] = [];
  const lines = reminderLines();
  for (let i = 0; i < days; i++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, t.hour, t.minute, 0, 0);
    if (date <= now) continue;
    if (i === 0 && readTonight) continue;
    const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
    plan.push({ date, body: lines[dayNumber % lines.length] });
  }
  return plan;
}
