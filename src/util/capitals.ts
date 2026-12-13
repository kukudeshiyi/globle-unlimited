import type { Capital } from "../lib/capital";
import data from "../data/capital_data.json";
import { dateDiffInDays } from "./dates";

// V1: fixed order based on bdubose/globle-capitals@73afb6f, with updated capital records.
// Reordering or changing its length changes existing dates. Use a dated V2 to change the pool.
export const capitals: readonly Capital[] = data;
export const capitalsById = new Map(capitals.map(city => [city.id, city]));
export function capitalForDay(day: string): Capital {
    const index = dateDiffInDays("1970-01-01", day) % capitals.length;
    return capitals[(index + capitals.length) % capitals.length];
}

export function normalizeCity(name: string) {
    return name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[’'.]/g, "").trim()
        .replace(new RegExp("[^\\p{L}\\p{N}]+", "gu"), " ").trim();
}

const names = capitals.map(city => ({
    city, keys: Array.from(new Set([city.city, city.city_ascii, ...(city.aliases ?? [])].map(normalizeCity))),
}));

export function capitalSuggestions(query: string) {
    const key = normalizeCity(query);
    if (!key) return [];
    return names.filter(entry => entry.keys.some(name => name.startsWith(key)))
        .sort((a, b) => Number(b.keys.includes(key)) - Number(a.keys.includes(key)) ||
            a.city.city_ascii.localeCompare(b.city.city_ascii, "en"))
        .slice(0, 6).map(entry => entry.city);
}

function editDistance(a: string, b: string) {
    let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 0; i < a.length; i++) {
        const row = [i + 1];
        for (let j = 0; j < b.length; j++) {
            row.push(Math.min(previous[j + 1] + 1, row[j] + 1, previous[j] + Number(a[i] !== b[j])));
        }
        previous = row;
    }
    return previous[b.length];
}

export function matchCapital(query: string): { city?: Capital; choices?: Capital[] } {
    const key = normalizeCity(query);
    if (!key || key.length > 100) return {};
    const exact = names.filter(entry => entry.keys.includes(key)).map(entry => entry.city);
    if (exact.length === 1) return { city: exact[0] };
    if (exact.length > 1) return { choices: exact };
    const prefixes = key.length >= 3 && capitalSuggestions(key);
    if (prefixes && prefixes.length) return { choices: prefixes };
    if (key.length < 4) return {};
    const ranked = names.map(entry => ({ city: entry.city,
        distance: Math.min(...entry.keys.map(name => editDistance(name, key))) }));
    const nearest = Math.min(...ranked.map(entry => entry.distance));
    return nearest <= (key.length >= 7 ? 2 : 1)
        ? { choices: ranked.filter(entry => entry.distance === nearest).slice(0, 3).map(entry => entry.city) }
        : {};
}

const toRad = (value: number) => value * Math.PI / 180;
const toDeg = (value: number) => value * 180 / Math.PI;
const earthRadius = 6371.0088;
export const maxCityDistance = Math.PI * earthRadius;
type Coordinates = Pick<Capital, "lat" | "lng">;

export function cityDistanceKm(a: Coordinates, b: Coordinates) {
    const lat1 = toRad(a.lat), lat2 = toRad(b.lat);
    const dLat = lat2 - lat1, dLng = toRad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return earthRadius * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function greatCircleInterpolator(start: Coordinates, end: Coordinates) {
    const lat = toRad(start.lat), lng = toRad(start.lng), endLat = toRad(end.lat);
    const deltaLng = toRad(end.lng) - lng;
    const angle = cityDistanceKm(start, end) / earthRadius;
    const bearing = Math.atan2(Math.sin(deltaLng) * Math.cos(endLat),
        Math.cos(lat) * Math.sin(endLat) - Math.sin(lat) * Math.cos(endLat) * Math.cos(deltaLng));
    return (fraction: number): Coordinates => {
        if (fraction === 0) return start;
        if (fraction === 1) return end;
        const d = angle * fraction;
        const pointLat = Math.asin(Math.sin(lat) * Math.cos(d) + Math.cos(lat) * Math.sin(d) * Math.cos(bearing));
        const pointLng = lng + Math.atan2(Math.sin(bearing) * Math.sin(d) * Math.cos(lat),
            Math.cos(d) - Math.sin(lat) * Math.sin(pointLat));
        return { lat: toDeg(pointLat), lng: (toDeg(pointLng) + 540) % 360 - 180 };
    };
}

export const cityFlag = (city: Capital) => /^[A-Z]{2}$/.test(city.iso2) ? city.iso2.toLowerCase() : undefined;
