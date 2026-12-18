import { archiveEnd, archiveDateError, formatArchiveDay, recentArchiveDays } from "./archive";
import { validateStoredValue } from "./storage";

it("limits the recent window to the archive start and at most seven days", () => {
    expect(recentArchiveDays("1970-01-01")).toEqual(["1970-01-01"]);
    expect(recentArchiveDays("1970-01-03")).toEqual(["1970-01-03", "1970-01-02", "1970-01-01"]);
    expect(recentArchiveDays("2027-01-02")).toEqual([
        "2027-01-02", "2027-01-01", "2026-12-31", "2026-12-30", "2026-12-29", "2026-12-28", "2026-12-27",
    ]);
    expect(recentArchiveDays("2028-03-01").slice(0, 3)).toEqual(["2028-03-01", "2028-02-29", "2028-02-28"]);
});

it("computes yesterday from the device's current calendar date", () => {
    jest.useFakeTimers("modern");
    try {
        jest.setSystemTime(new Date(2027, 0, 1, 0, 1));
        expect(archiveEnd()).toBe("2026-12-31");
        jest.setSystemTime(new Date(2028, 2, 1, 0, 1));
        expect(archiveEnd()).toBe("2028-02-29");
    } finally {
        jest.useRealTimers();
    }
});

it("rejects invalid calendar days or days outside the archive, including today", () => {
    const range = "Choose a date from January 1, 1970 to December 16, 2026.";
    for (const day of ["", "2026-2-04", "2026-02-29", "2026-11-31", "2026-99-01"]) {
        expect(archiveDateError(day, "2026-12-16")).toBe("Enter a valid date.");
    }
    for (const day of ["1969-12-31", "2026-12-17", "2027-01-01"]) {
        expect(archiveDateError(day, "2026-12-16")).toBe(range);
    }
    for (const day of ["1970-01-01", "2026-12-16"]) {
        expect(archiveDateError(day, "2026-12-16")).toBe("");
    }
    expect(formatArchiveDay("2028-02-29")).toBe("February 29, 2028");
});

it("validates guesses by exact date and unique country name", () => {
    const day = "2026-12-16", key = `archiveGuesses:${day}`;
    const data = { day, countries: ["Italy", "Brazil"] };
    expect(validateStoredValue(key, data)).toBe(true);
    expect(validateStoredValue(key, { ...data, day: "2026-12-15" })).toBe(false);
    expect(validateStoredValue(key, { ...data, countries: ["Italy", "Italy"] })).toBe(false);
    expect(validateStoredValue(key, { ...data, countries: ["Not a country"] })).toBe(false);
});
