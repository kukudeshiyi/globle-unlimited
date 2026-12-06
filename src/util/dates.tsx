export function localDay(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function dateDiffInDays(day1: string, day2: string) {
    return Math.round((Date.parse(day2 + "T00:00:00Z") - Date.parse(day1 + "T00:00:00Z")) / 86400000);
}
export function previousDay(day: string) {
    const calendarDate = new Date(day + "T00:00:00Z");
    calendarDate.setUTCDate(calendarDate.getUTCDate() - 1);
    return calendarDate.toISOString().slice(0, 10);
}
// Deliberately fixed at page load: an open game continues across midnight.
export const today = localDay();
