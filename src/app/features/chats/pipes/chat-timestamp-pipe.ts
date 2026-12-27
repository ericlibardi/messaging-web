import { Pipe, PipeTransform, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';

/**
 * Formats an ISO timestamp the way chat clients do, in four tiers:
 *
 * | When              | en        | es        |
 * | ----------------- | --------- | --------- |
 * | today             | `10:24 AM`| `10:24`   |
 * | yesterday         | `Yesterday` | `Ayer`  |
 * | 2–6 days ago      | `Monday`  | `lunes`   |
 * | older             | `25/12/2026` (en-US: `12/25/2026`) |
 *
 * Formatting goes through `Intl` rather than Angular's `DatePipe` so no locale
 * data has to be registered — the browser's own ICU data handles 12h/24h time
 * and date-component order per locale.
 *
 * KNOWN LIMITATION: this is a pure pipe, so it memoizes on its input. A tab left
 * open across midnight keeps showing "Yesterday" until something re-renders.
 * Fixable with a clock signal that ticks each minute if it ever matters.
 */
@Pipe({ name: 'chatTimestamp' })
export class ChatTimestampPipe implements PipeTransform {
  private readonly transloco = inject(TranslocoService);

  /**
   * Ticks on language change *and* on translation load. Read inside `transform`
   * purely to register a reactive dependency, so the rendered label refreshes
   * when the user switches language or the translation file finishes loading.
   */
  private readonly translationState = toSignal(this.transloco.events$, { initialValue: null });

  transform(value: string | null | undefined, now: Date = new Date()): string {
    this.translationState();

    if (!value) return '';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    const locale = this.transloco.getActiveLang();
    const days = calendarDaysBetween(date, now);

    // Future timestamps (clock skew between client and server) read as "now".
    if (days <= 0) return format(locale, 'time').format(date);
    if (days === 1) return this.transloco.translate('chats.date.yesterday');
    if (days < 7) return format(locale, 'weekday').format(date);

    return format(locale, 'date').format(date);
  }
}

/**
 * Whole calendar days between two instants — not 24-hour spans. 23:50 and 00:10
 * are one day apart even though only 20 minutes passed. Rounding absorbs the
 * 23/25-hour days that DST transitions produce.
 */
function calendarDaysBetween(from: Date, to: Date): number {
  const startOfDay = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

  return Math.round((startOfDay(to) - startOfDay(from)) / 86_400_000);
}

type FormatKind = 'time' | 'weekday' | 'date';

const FORMAT_OPTIONS: Record<FormatKind, Intl.DateTimeFormatOptions> = {
  time: { hour: 'numeric', minute: '2-digit' },
  weekday: { weekday: 'long' },
  date: { day: '2-digit', month: '2-digit', year: 'numeric' },
};

// `Intl.DateTimeFormat` construction is comparatively expensive, and the chat
// list re-renders often. One instance per locale+kind is plenty.
const formatterCache = new Map<string, Intl.DateTimeFormat>();

function format(locale: string, kind: FormatKind): Intl.DateTimeFormat {
  const key = `${locale}:${kind}`;
  let formatter = formatterCache.get(key);

  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, FORMAT_OPTIONS[kind]);
    formatterCache.set(key, formatter);
  }

  return formatter;
}
