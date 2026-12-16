import type { Country } from "../lib/country";
import { answerForDay } from "./answer";
import { localDay } from "./dates";

export type PracticeRound = {
    id: string;
    answerId: string;
    guesses: string[];
    hint: boolean;
    revealed: boolean;
    won: boolean;
    settled: boolean;
};

export type PracticeSave = {
    round: PracticeRound;
    roundsWon: number;
    winningGuesses: number;
};

const countries: Country[] = require("../data/country_data.json").features;
export const practiceCountries = new Map(countries.map(country => [country.properties.NAME, country]));

export function newPracticeRound(previousAnswer?: string): PracticeRound {
    const dailyAnswer = answerForDay(localDay()).properties.NAME;
    const candidates = countries.filter(({ properties: { NAME } }) => NAME !== dailyAnswer && NAME !== previousAnswer);
    const answer = candidates[Math.floor(Math.random() * candidates.length)];
    const id = Array.from(crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16).padStart(8, "0")).join("");
    return { id, answerId: answer.properties.NAME, guesses: [], hint: false, revealed: false, won: false, settled: false };
}

export function addPracticeGuess(save: PracticeSave, guess: string): PracticeSave {
    const { round } = save;
    if (round.won || round.guesses.includes(guess) || !practiceCountries.has(guess)) return save;
    const guesses = [...round.guesses, guess];
    const won = guess === round.answerId;
    return {
        round: { ...round, guesses, won, settled: won },
        roundsWon: save.roundsWon + (won ? 1 : 0),
        winningGuesses: save.winningGuesses + (won ? guesses.length : 0),
    };
}
