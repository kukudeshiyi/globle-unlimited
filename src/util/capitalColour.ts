import { interpolateTurbo } from "d3-scale-chromatic";
import type { Capital } from "../lib/capital";
import { cityDistanceKm, greatCircleInterpolator, maxCityDistance } from "./capitals";

const coldestDistanceKm = 8_000;

type Coordinates = Pick<Capital, "lat" | "lng">;

export function capitalColor(point: Coordinates, answer: Coordinates) {
    const fraction = 1 - Math.min(1, cityDistanceKm(point, answer) / coldestDistanceKm);
    return interpolateTurbo(fraction);
}

export function capitalArcColor(start: Coordinates, end: Coordinates, answer: Coordinates) {
    const pointAt = greatCircleInterpolator(start, end);
    return (fraction: number) => capitalColor(pointAt(fraction), answer);
}

export function capitalEmoji(guesses: Capital[], answer: Capital) {
    return guesses.map((city, index) => {
        const scale = cityDistanceKm(city, answer) / maxCityDistance;
        const square = city.id === answer.id ? "🟩" : scale < 0.1 ? "🟥" : scale < 0.25 ? "🟧" : scale < 0.5 ? "🟨" : "⬜";
        return (index > 0 && index % 8 === 0 ? "\n" : "") + square;
    }).join("");
}
