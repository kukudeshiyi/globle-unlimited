import { useEffect, useMemo, useState } from "react";
import { Country } from "../lib/country";
import { answerCountry, answerName } from "../util/answer";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { Guesses, Stats } from "../lib/localStorage";
import { today } from "../util/dates";
import { polygonDistance } from "../util/distance";
import { getColourEmoji } from "../util/colour";
import { firstStats, recordWin } from "../util/statistics";
import CountryPlay from "../components/CountryPlay";
import PuzzleReveals from "../components/PuzzleReveals";
const countries: Country[] = require("../data/country_data.json").features;
export default function Game({ showStats }: {
    showStats: () => void;
}) {
    const [saved, saveGuesses] = useLocalStorage<Guesses>("guesses", { day: today, countries: [] });
    const [, saveStats] = useLocalStorage<Stats>("statistics", firstStats);
    const initial = useMemo(() => saved.day === today ? Array.from(new Set(saved.countries)).map(n => countries.find(c => c.properties.NAME === n)).filter((c): c is Country => !!c).map(c => ({ ...c, proximity: polygonDistance(c, answerCountry) })) : [], []); // eslint-disable-line react-hooks/exhaustive-deps
    const [guesses, setGuesses] = useState<Country[]>(initial);
    const win = guesses.some(c => c.properties.NAME === answerName);
    useEffect(() => { saveGuesses({ day: today, countries: guesses.map(c => c.properties.NAME) }); }, [guesses, saveGuesses]);
    useEffect(() => {
        if (!win)
            return;
        const emoji = guesses.map(c => getColourEmoji(c, answerCountry)).reduce((s, c, i) => s + (i > 0 && i % 8 === 0 ? "\n" : "") + c, "");
        saveStats(previous => recordWin(previous, today, guesses.length, emoji));
    }, [win, guesses, saveStats]);
    return <CountryPlay guesses={guesses} setGuesses={setGuesses} win={win} reveals={<PuzzleReveals/>} completion={<>
        <button className="primary-button" onClick={showStats}>View statistics &amp; share</button>
        <p className="muted">A new puzzle is available after midnight in your local time. Refresh then to start it.</p>
    </>}/>;
}
