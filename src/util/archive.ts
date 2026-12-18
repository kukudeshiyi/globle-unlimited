import config from "../data/archive-config.json";
import { localDay, previousDay } from "./dates";

export const archiveStart = config.start;
const formatter = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
export const formatArchiveDay = (day: string) => formatter.format(new Date(`${day}T00:00:00Z`));

export function archiveEnd() {
    return previousDay(localDay());
}

export function recentArchiveDays(end: string) {
    const days: string[] = [];
    for (let day = end; day >= archiveStart && days.length < config.recentCount; day = previousDay(day)) {
        days.push(day);
    }
    return days;
}

export function archiveDateError(day: string, end: string) {
    const date = new Date(`${day}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== day) {
        return "Enter a valid date.";
    }
    if (end < archiveStart) return "No archived puzzles are available yet.";
    if (day < archiveStart || day > end) return `Choose a date from ${formatArchiveDay(archiveStart)} to ${formatArchiveDay(end)}.`;
    return "";
}
