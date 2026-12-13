import { capitalForDay, capitals, cityDistanceKm, greatCircleInterpolator, matchCapital } from './capitals';
import { firstCapitalStats, recordCapitalWin, resetCapitalStats, summarizeCapitalStats } from './capitalStats';
import { previousDay } from './dates';
import { validateStoredValue } from './storage';

function city(name: string) {
    const result = matchCapital(name).city;
    if (!result) throw new Error(`Unknown test capital: ${name}`);
    return result;
}

test('the fixed capital calendar advances by local calendar labels across leap day', () => {
    const leap = capitals.indexOf(capitalForDay('2024-02-29'));
    expect(capitalForDay(previousDay('2024-03-01'))).toBe(capitals[leap]);
    expect(capitalForDay('2024-03-01')).toBe(capitals[(leap + 1) % capitals.length]);
    expect(capitalForDay('2026-12-12')).toBe(capitalForDay('2026-12-12'));
    expect(capitals).toHaveLength(196);
    expect(new Set(capitals.map(entry => entry.id)).size).toBe(capitals.length);
});

test('explicit names and aliases match one capital ID, but approximate matches do not submit', () => {
    expect(city('Washington D.C.').id).toBe(city('Washington').id);
    expect(city('Beijing').id).toBe(city('Peking').id);
    expect(city('東京').id).toBe(city('Tokyo').id);
    expect(city('Bogotá').id).toBe(city('Bogota').id);
    expect(city('Nur-Sultan')).toBe(city('Astana'));
    expect(city('Oyala')).toBe(city('Ciudad de la Paz'));
    expect(matchCapital('Malabo').city).toBeUndefined();
    expect(matchCapital('Londn')).toEqual({ choices: [city('London')] });
    expect(matchCapital('!!!')).toEqual({});
    for (const entry of capitals) expect(city(entry.city_ascii).id).toBe(entry.id);
});

test('distance and interpolation follow a great circle across the date line', () => {
    const paris = city('Paris'), london = city('London'), tokyo = city('Tokyo');
    expect(cityDistanceKm(paris, paris)).toBe(0);
    expect(cityDistanceKm(paris, london)).toBeGreaterThan(330);
    expect(cityDistanceKm(paris, london)).toBeLessThan(350);
    expect(cityDistanceKm(london, paris)).toBeLessThan(cityDistanceKm(tokyo, paris));
    const a = { lat: 0, lng: 170 }, b = { lat: 0, lng: -170 };
    const pointAt = greatCircleInterpolator(a, b);
    expect(pointAt(0)).toEqual(a);
    expect(pointAt(1)).toEqual(b);
    const middle = pointAt(0.5);
    expect(Math.abs(middle.lng)).toBeCloseTo(180);
    expect(cityDistanceKm(a, middle) + cityDistanceKm(middle, b)).toBeCloseTo(cityDistanceKm(a, b));
});

test('capital wins deduplicate by date and a reset excludes the current completed puzzle', () => {
    const one = recordCapitalWin(firstCapitalStats, '2024-02-28', 2);
    const two = recordCapitalWin(one, '2024-02-29', 3);
    expect(recordCapitalWin(two, '2024-02-28', 99)).toBe(two);
    expect(summarizeCapitalStats(two, '2024-03-01')).toMatchObject({ currentStreak: 2, maxStreak: 2, usedGuesses: [2, 3] });
    expect(summarizeCapitalStats(two, '2024-03-02').currentStreak).toBe(0);
    const reset = resetCapitalStats(two, '2024-02-29');
    expect(recordCapitalWin(reset, '2024-02-28', 2)).toBe(reset);
    expect(recordCapitalWin(reset, '2024-02-29', 3)).toBe(reset);
    expect(recordCapitalWin(reset, '2024-03-01', 1).wins).toEqual({ '2024-03-01': 1 });
});

test('capital storage rejects invalid dates, counts, IDs and suggestion settings', () => {
    expect(validateStoredValue('capitalSuggestions', 'false')).toBe(false);
    expect(validateStoredValue('capitalGuesses:2024-02-29', { day: '2024-02-29', ids: [1] })).toBe(true);
    expect(validateStoredValue('capitalGuesses:2026-02-30', { day: '2026-02-30', ids: [] })).toBe(false);
    expect(validateStoredValue('capitalGuesses:2024-02-29', { day: '2024-02-29', ids: ['1'] })).toBe(false);
    expect(validateStoredValue('capitalStatistics', { wins: { '2024-02-29': 0 } })).toBe(false);
});
