const validDay = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const validCalendarDay = (v: unknown) => validDay(v) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
const count = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0;
export function validateStoredValue(key: string, v: any): boolean {
    if (key === "locale")
        return ["en-CA", "es-MX", "pt-BR", "de-DE", "fr-FR", "hu-HU", "it-IT", "pl-PL", "sv-SE"].includes(v);
    if (key === "countrySuggestions" || key === "capitalSuggestions")
        return typeof v === "boolean";
    if (!v || typeof v !== "object")
        return false;
    if (key === "theme")
        return ["nightMode", "highContrast", "prideMode"].every(k => typeof v[k] === "boolean");
    if (key === "guesses")
        return validDay(v.day) && Array.isArray(v.countries) && v.countries.every((n: unknown) => typeof n === "string");
    if (key.startsWith("capitalGuesses:"))
        return key === `capitalGuesses:${v.day}` && validCalendarDay(v.day) && Array.isArray(v.ids) && v.ids.every(count);
    if (key === "capitalStatistics")
        return (v.resetDays === undefined || (Array.isArray(v.resetDays) && v.resetDays.every(validCalendarDay))) &&
            !!v.wins && typeof v.wins === "object" && !Array.isArray(v.wins) &&
            Object.entries(v.wins).every(([day, guesses]) => validCalendarDay(day) && count(guesses) && Number(guesses) > 0);
    if (key === "statistics")
        return [v.gamesWon, v.currentStreak, v.maxStreak].every(count) && validDay(v.lastWin) && Array.isArray(v.usedGuesses) && v.usedGuesses.every((n: unknown) => count(n) && (n as number) > 0) && v.usedGuesses.length === v.gamesWon && v.currentStreak <= v.maxStreak && v.maxStreak <= v.gamesWon && typeof v.emojiGuesses === "string";
    return true;
}
