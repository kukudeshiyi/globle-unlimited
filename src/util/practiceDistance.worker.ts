import type { Country } from "../lib/country";
import { polygonDistance } from "./distance";

globalThis.onmessage = (event: MessageEvent<{ guess: Country; answer: Country }>) => {
    const { guess, answer } = event.data;
    globalThis.postMessage({ id: guess.properties.NAME, meters: polygonDistance(guess, answer) });
};
