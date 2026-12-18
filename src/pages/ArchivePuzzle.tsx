import { useMemo, useState } from "react";
import CountryPlay from "../components/CountryPlay";
import { PuzzleRevealControls } from "../components/PuzzleReveals";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { Country } from "../lib/country";
import type { Guesses } from "../lib/localStorage";
import { answerForDay } from "../util/answer";
import { polygonDistance } from "../util/distance";

const countries = new Map<string, Country>((require("../data/country_data.json").features as Country[])
    .map(country => [country.properties.NAME, country]));

export default function ArchivePuzzle({ day }: { day: string }) {
    const answer = answerForDay(day);
    const name = answer.properties.NAME;
    const [saved, save] = useLocalStorage<Guesses>(`archiveGuesses:${day}`, { day, countries: [] });
    const [attempt, setAttempt] = useState(0);
    const guesses = useMemo(() => {
        const list: Country[] = [];
        for (const guess of saved.countries) {
            const country = countries.get(guess)!;
            list.push({ ...country, proximity: polygonDistance(country, answer) });
            if (guess === name) break;
        }
        return list;
    }, [saved, name, answer]);
    const win = saved.countries.includes(name);
    return <CountryPlay key={attempt} guesses={guesses} win={win} answer={answer} focusOnMount={attempt > 0}
        onCountryGuess={country => save(previous => {
            const guess = country.properties.NAME;
            return previous.countries.includes(name) || previous.countries.includes(guess)
                ? previous : { day, countries: [...previous.countries, guess] };
        })}
        reveals={<PuzzleRevealControls day={day} answer={name} archive/>}
        completion={<button className="primary-button" type="button" onClick={() => {
            save({ day, countries: [] });
            setAttempt(previous => previous + 1);
        }}>Play again</button>}/>;
}
