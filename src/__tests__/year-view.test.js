import {
  buildYearWeeksArray,
  getElapsedDaysInYear,
  groupWeeksByMonth,
  toLocalDateKey,
} from '../utils/date-utils.js';

describe('buildYearWeeksArray', () => {
  const allDays = (weeks) => weeks.flat().filter(Boolean);

  it('covers every day of the year exactly once, Jan 1 to Dec 31', () => {
    const days = allDays(buildYearWeeksArray(2026, 'monday'));
    expect(days).toHaveLength(365);
    expect(toLocalDateKey(days[0])).toBe('2026-01-01');
    expect(toLocalDateKey(days[days.length - 1])).toBe('2026-12-31');
  });

  it('handles leap years', () => {
    expect(allDays(buildYearWeeksArray(2024, 'sunday'))).toHaveLength(366);
  });

  it('pads the first and last week with nulls to keep alignment', () => {
    // 2026-01-01 is a Thursday: Mon-Wed of the first column are padding
    const weeks = buildYearWeeksArray(2026, 'monday');
    expect(weeks[0].slice(0, 3)).toEqual([null, null, null]);
    expect(weeks[0][3].getDay()).toBe(4);
    // 2026-12-31 is a Thursday: Fri-Sun of the last column are padding
    expect(weeks[weeks.length - 1].slice(4)).toEqual([null, null, null]);
    weeks.forEach((week) => expect(week).toHaveLength(7));
  });

  it('starts columns on the configured day of week', () => {
    const sunday = buildYearWeeksArray(2026, 'sunday');
    // Thursday is index 4 when weeks start on Sunday
    expect(sunday[0].slice(0, 4)).toEqual([null, null, null, null]);
    sunday.forEach((week) => {
      const first = week.find(Boolean);
      const idx = week.indexOf(first);
      expect(first.getDay()).toBe(idx);
    });
  });

  it('labels months January through December', () => {
    const groups = groupWeeksByMonth(buildYearWeeksArray(2026, 'monday'));
    expect(groups.map((g) => g.month)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
  });
});

describe('getElapsedDaysInYear', () => {
  it('counts days up to and including today', () => {
    expect(getElapsedDaysInYear(2026, new Date(2026, 0, 1, 9))).toBe(1);
    expect(getElapsedDaysInYear(2026, new Date(2026, 2, 1, 23))).toBe(60);
  });

  it('clamps to the year bounds', () => {
    expect(getElapsedDaysInYear(2026, new Date(2025, 11, 31))).toBe(0);
    expect(getElapsedDaysInYear(2024, new Date(2026, 5, 1))).toBe(366);
  });
});
