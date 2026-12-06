import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { GlobeMethods } from "react-globe.gl";
import { Country } from "../lib/country";
import { answerCountry, answerName } from "../util/answer";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { Guesses, Stats } from "../lib/localStorage";
import { today } from "../util/dates";
import { polygonDistance } from "../util/distance";
import { getColourEmoji } from "../util/colour";
import { firstStats, recordWin } from "../util/statistics";
import Guesser from "../components/Guesser";
import PuzzleReveals from "../components/PuzzleReveals";
import List from "../components/List";
import GlobeBoundary from "../components/GlobeBoundary";
const Globe = lazy(() => import("../components/Globe"));
const countries: Country[] = require("../data/country_data.json").features;
export default function Game({ showStats }: {
    showStats: () => void;
}) {
    const [saved, saveGuesses] = useLocalStorage<Guesses>("guesses", { day: today, countries: [] });
    const [, saveStats] = useLocalStorage<Stats>("statistics", firstStats);
    const initial = useMemo(() => saved.day === today ? Array.from(new Set(saved.countries)).map(n => countries.find(c => c.properties.NAME === n)).filter((c): c is Country => !!c).map(c => ({ ...c, proximity: polygonDistance(c, answerCountry) })) : [], []); // eslint-disable-line react-hooks/exhaustive-deps
    const [guesses, setGuesses] = useState<Country[]>(initial);
    const win = guesses.some(c => c.properties.NAME === answerName);
    const globeRef = useRef<GlobeMethods>(null!);
    useEffect(() => { saveGuesses({ day: today, countries: guesses.map(c => c.properties.NAME) }); }, [guesses, saveGuesses]);
    useEffect(() => {
        if (!win)
            return;
        const emoji = guesses.map(c => getColourEmoji(c, answerCountry)).reduce((s, c, i) => s + (i > 0 && i % 8 === 0 ? "\n" : "") + c, "");
        saveStats(previous => recordWin(previous, today, guesses.length, emoji));
    }, [win, guesses, saveStats]);
    return <><Guesser guesses={guesses} setGuesses={setGuesses} win={win}/>
        <div className="play-layout"><div className="globe-stage"><GlobeBoundary><Suspense fallback={<div className="globe-loading" role="status">Loading the globe… You can already enter a guess.</div>}><Globe guesses={guesses} globeRef={globeRef}/></Suspense></GlobeBoundary></div>
            <PuzzleReveals/>
            {guesses.length > 0 && <div className="results-panel"><List guesses={guesses} win={win} globeRef={globeRef}/>{win && <div className="win-card"><p>You found it in {guesses.length} {guesses.length === 1 ? "guess" : "guesses"}.</p><button className="primary-button" onClick={showStats}>View statistics & share</button><p className="muted">A new puzzle is available after midnight in your local time. Refresh then to start it.</p></div>}</div>}</div></>;
}
