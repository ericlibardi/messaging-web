import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';

import { ChatTimestampPipe } from './chat-timestamp-pipe';

describe('ChatTimestampPipe', () => {
  // A fixed "now" so the tiers are deterministic: Friday 25 Dec 2026, 14:00 local.
  const now = new Date(2026, 11, 25, 14, 0, 0);

  const at = (year: number, month: number, day: number, hour = 10, minute = 24) =>
    new Date(year, month, day, hour, minute).toISOString();

  const createPipe = (activeLang: string) => {
    TestBed.configureTestingModule({
      providers: [
        ChatTimestampPipe,
        {
          provide: TranslocoService,
          useValue: {
            events$: of(null),
            getActiveLang: () => activeLang,
            translate: (key: string) => (key === 'chats.date.yesterday' ? 'Yesterday' : key),
          },
        },
      ],
    });

    return TestBed.inject(ChatTimestampPipe);
  };

  describe('tiers', () => {
    it('shows the time for today', () => {
      const pipe = createPipe('en');
      expect(pipe.transform(at(2026, 11, 25, 10, 24), now)).toBe('10:24 AM');
    });

    it('shows a label for yesterday', () => {
      const pipe = createPipe('en');
      expect(pipe.transform(at(2026, 11, 24), now)).toBe('Yesterday');
    });

    it('shows the weekday for the last week', () => {
      const pipe = createPipe('en');
      expect(pipe.transform(at(2026, 11, 21), now)).toBe('Monday');
    });

    it('shows a numeric date for anything older', () => {
      const pipe = createPipe('en-GB');
      expect(pipe.transform(at(2026, 11, 13), now)).toBe('13/12/2026');
    });

    it('treats the 7-day boundary as old, not a weekday', () => {
      const pipe = createPipe('en-GB');
      expect(pipe.transform(at(2026, 11, 18), now)).toBe('18/12/2026');
    });
  });

  describe('calendar-day boundaries', () => {
    it('counts calendar days, not 24-hour spans', () => {
      const pipe = createPipe('en');
      // 23:50 the previous night is ~14 hours before `now`, but it is still
      // "yesterday" rather than "today".
      expect(pipe.transform(at(2026, 11, 24, 23, 50), now)).toBe('Yesterday');
    });

    it('treats a future timestamp as now', () => {
      const pipe = createPipe('en');
      expect(pipe.transform(at(2026, 11, 26, 9, 0), now)).toBe('9:00 AM');
    });
  });

  describe('locale', () => {
    it('uses 24-hour time and day-first dates for Spanish', () => {
      const pipe = createPipe('es');
      expect(pipe.transform(at(2026, 11, 25, 14, 5), now)).toBe('14:05');
      expect(pipe.transform(at(2026, 11, 13), now)).toBe('13/12/2026');
    });

    it('uses the localised weekday name', () => {
      const pipe = createPipe('es');
      expect(pipe.transform(at(2026, 11, 21), now)).toBe('lunes');
    });
  });

  describe('bad input', () => {
    it.each([null, undefined, '', 'not-a-date'])('returns an empty string for %p', (value) => {
      const pipe = createPipe('en');
      expect(pipe.transform(value, now)).toBe('');
    });
  });
});
