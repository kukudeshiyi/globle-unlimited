import { Stats } from "../lib/localStorage";
import { dateDiffInDays } from "./dates";
export const firstStats: Stats = { gamesWon: 0, lastWin: "1970-01-01", currentStreak: 0, maxStreak: 0, usedGuesses: [], emojiGuesses: "" };
export function recordWin(stats: Stats, day: string, guesses: number, emoji: string): Stats {
    if (stats.lastWin >= day)
        return stats;
    const currentStreak = dateDiffInDays(stats.lastWin, day) === 1 ? stats.currentStreak + 1 : 1;
    return { gamesWon: stats.gamesWon + 1, lastWin: day, currentStreak, maxStreak: Math.max(currentStreak, stats.maxStreak), usedGuesses: [...stats.usedGuesses, guesses], emojiGuesses: emoji };
}
export function shareResult(day: string, count: number, emoji: string) {
    return `Globle Unlimited · ${day}\n${count} guesses\n${emoji}\nhttps://globleunlimited.app/`;
}
