const validDay = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const count = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0;
export function validateStoredValue(key: string, v: any): boolean {
    if (key === "locale")
        return ["en-CA", "es-MX", "pt-BR", "de-DE", "fr-FR", "hu-HU", "it-IT", "pl-PL", "sv-SE"].includes(v);
    if (key === "countrySuggestions")
        return typeof v === "boolean";
    if (!v || typeof v !== "object")
        return false;
    if (key === "theme")
        return ["nightMode", "highContrast", "prideMode"].every(k => typeof v[k] === "boolean");
    if (key === "guesses")
        return validDay(v.day) && Array.isArray(v.countries) && v.countries.every((n: unknown) => typeof n === "string");
    if (key === "statistics")
        return [v.gamesWon, v.currentStreak, v.maxStreak].every(count) && validDay(v.lastWin) && Array.isArray(v.usedGuesses) && v.usedGuesses.every((n: unknown) => count(n) && (n as number) > 0) && v.usedGuesses.length === v.gamesWon && v.currentStreak <= v.maxStreak && v.maxStreak <= v.gamesWon && typeof v.emojiGuesses === "string";
    return true;
}
