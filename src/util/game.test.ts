import { localDay, dateDiffInDays } from './dates';
import { firstStats, recordWin, shareResult } from './statistics';
import { validateStoredValue } from './storage';
test('local dates follow device midnight and calendar differences ignore DST', () => {
    expect(localDay(new Date(2026, 11, 31, 23, 59, 59))).toBe('2026-12-31');
    expect(localDay(new Date(2027, 0, 1, 0, 0, 0))).toBe('2027-01-01');
    expect(dateDiffInDays('2026-03-08', '2026-03-09')).toBe(1);
    expect(dateDiffInDays('2024-02-28', '2024-03-01')).toBe(2);
    expect(dateDiffInDays('2026-12-31', '2027-01-01')).toBe(1);
});
test('wins accumulate once per puzzle and missing a day resets the streak', () => {
    const one = recordWin(firstStats, '2026-11-29', 7, '⬜🟩');
    expect(recordWin(one, '2026-11-29', 7, '⬜🟩')).toBe(one);
    const two = recordWin(one, '2026-11-30', 2, '🟥🟩');
    expect(two.currentStreak).toBe(2);
    const afterGap = recordWin(two, '2026-12-02', 3, '⬜🟥🟩');
    expect(afterGap.currentStreak).toBe(1);
    expect(afterGap.maxStreak).toBe(2);
    expect(afterGap.usedGuesses).toEqual([7, 2, 3]);
    expect(recordWin(afterGap, '2026-12-01', 1, '🟩')).toBe(afterGap);
});
test('invalid stored shapes are rejected rather than crashing the UI', () => {
    expect(validateStoredValue('statistics', firstStats)).toBe(true);
    expect(validateStoredValue('statistics', { ...firstStats, gamesWon: -1 })).toBe(false);
    expect(validateStoredValue('statistics', { ...firstStats, usedGuesses: ['oops'] })).toBe(false);
    expect(validateStoredValue('guesses', { day: '2026-11-29', countries: ['France'] })).toBe(true);
    expect(validateStoredValue('guesses', { day: 'bad', countries: [] })).toBe(false);
    expect(validateStoredValue('theme', { nightMode: 'yes' })).toBe(false);
    expect(validateStoredValue('locale', 'no-such-language')).toBe(false);
});
test('sharing uses the puzzle date and site identity without an answer', () => {
    expect(shareResult('2026-11-29', 7, '⬜🟥🟩')).toBe('Globle Unlimited · 2026-11-29\n7 guesses\n⬜🟥🟩\nhttps://globleunlimited.app/');
});
