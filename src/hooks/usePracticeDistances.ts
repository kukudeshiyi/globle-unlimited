import { useEffect, useRef, useState } from "react";
import type { Country } from "../lib/country";
import { polygonDistance } from "../util/distance";
import { practiceCountries } from "../util/practice";

export function usePracticeDistances(roundId?: string, answer?: Country, guesses?: string[]) {
    const [result, setResult] = useState<{ roundId?: string; distances: Record<string, number> }>();
    const worker = useRef<Worker>();
    const requested = useRef(new Set<string>());

    useEffect(() => {
        if (!roundId) return;
        requested.current.clear();
        return () => { worker.current?.terminate(); worker.current = undefined; };
    }, [roundId]);

    useEffect(() => {
        if (!answer || !guesses?.length) return;
        const ready = (id: string, meters: number) => setResult(previous => ({ roundId, distances: {
            ...(previous?.roundId === roundId ? previous?.distances : {}), [id]: meters,
        } }));
        if (!worker.current) {
            try {
                const active = new Worker(new URL("../util/practiceDistance.worker.ts", import.meta.url));
                active.onmessage = event => ready(event.data.id, event.data.meters);
                active.onerror = () => {
                    if (worker.current !== active) return;
                    active.terminate();
                    worker.current = undefined;
                    requested.current.forEach(id => ready(id, id === answer.properties.NAME ? 0 : polygonDistance(practiceCountries.get(id)!, answer)));
                };
                worker.current = active;
            } catch { /* Use the same distance calculation in browsers without workers. */ }
        }
        for (const id of guesses) {
            if (requested.current.has(id)) continue;
            requested.current.add(id);
            const guess = practiceCountries.get(id)!;
            if (id === answer.properties.NAME) ready(id, 0);
            else if (worker.current) worker.current.postMessage({ guess, answer });
            else ready(id, polygonDistance(guess, answer));
        }
    }, [roundId, answer, guesses]);

    return result?.roundId === roundId ? result?.distances : undefined;
}
