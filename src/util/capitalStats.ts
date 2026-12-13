import type { CapitalStats } from "../lib/capitals-storage";
import { dateDiffInDays } from "./dates";

export const firstCapitalStats: CapitalStats = { wins: {} };

export function recordCapitalWin(stats: CapitalStats, day: string, count: number): CapitalStats {
    if (stats.wins[day] || stats.resetDays?.includes(day)) return stats;
    return { ...stats, wins: { ...stats.wins, [day]: count } };
}

export function resetCapitalStats(stats: CapitalStats, completedDay?: string): CapitalStats {
    const resetDays = new Set([...(stats.resetDays ?? []), ...Object.keys(stats.wins)]);
    if (completedDay) resetDays.add(completedDay);
    return { wins: {}, resetDays: Array.from(resetDays) };
}

export function summarizeCapitalStats({ wins }: CapitalStats, day: string) {
    const dates = Object.keys(wins).sort();
    let currentStreak = 0, maxStreak = 0;
    dates.forEach((date, index) => {
        currentStreak = index > 0 && dateDiffInDays(dates[index - 1], date) === 1 ? currentStreak + 1 : 1;
        maxStreak = Math.max(maxStreak, currentStreak);
    });
    const lastWin = dates[dates.length - 1] ?? "1970-01-01";
    return {
        gamesWon: dates.length, lastWin, maxStreak,
        currentStreak: dateDiffInDays(lastWin, day) > 1 ? 0 : currentStreak,
        usedGuesses: dates.map(date => wins[date]), emojiGuesses: "",
    };
}

export function shareCapitalResult(day: string, count: number, emoji: string) {
    return `Globle Capitals · ${day}\n${count} ${count === 1 ? "guess" : "guesses"}\n${emoji}\nhttps://globleunlimited.app/globle-capitals/`;
}
