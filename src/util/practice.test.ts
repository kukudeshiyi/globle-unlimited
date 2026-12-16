import { answerForDay } from "./answer";
import { addPracticeGuess, newPracticeRound, practiceCountries } from "./practice";
import type { PracticeSave } from "./practice";

beforeAll(() => {
    Object.defineProperty(globalThis, "crypto", { configurable: true, value: require("crypto").webcrypto });
});

afterAll(() => {
    Reflect.deleteProperty(globalThis, "crypto");
});

afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
});

test("new rounds exclude the current local daily answer and the previous practice answer", () => {
    jest.useFakeTimers("modern");
    const firstDay = new Date(2026, 11, 15, 23, 59);
    const nextDay = new Date(2026, 11, 16, 0, 1);
    const firstDaily = answerForDay("2026-12-15").properties.NAME;
    const nextDaily = answerForDay("2026-12-16").properties.NAME;
    expect(firstDaily).not.toBe(nextDaily);

    // Select a country at the same index in either day's filtered pool.
    const firstPool = Array.from(practiceCountries.keys()).filter(country => country !== firstDaily);
    jest.spyOn(Math, "random").mockReturnValue((firstPool.indexOf(nextDaily) + 0.5) / firstPool.length);
    jest.setSystemTime(firstDay);
    const savedRound = newPracticeRound();
    expect(savedRound.answerId).toBe(nextDaily);

    jest.setSystemTime(nextDay);
    expect(savedRound.answerId).toBe(nextDaily);
    expect(newPracticeRound(savedRound.answerId).answerId).not.toBe(nextDaily);

    const otherPreviousAnswer = firstDaily;
    const fullPool = Array.from(practiceCountries.keys());
    const allowed = fullPool.filter(country => country !== nextDaily && country !== otherPreviousAnswer);
    expect(allowed.map((_, index) => {
        jest.mocked(Math.random).mockReturnValue((index + 0.5) / allowed.length);
        return newPracticeRound(otherPreviousAnswer).answerId;
    })).toEqual(allowed);
});

test("revealing, resetting and retrying do not double count a win", () => {
    const round = newPracticeRound();
    const another = Array.from(practiceCountries.keys()).find(country => country !== round.answerId)!;
    const save: PracticeSave = { round: { ...round, revealed: true }, roundsWon: 0, winningGuesses: 0 };
    const firstGuess = addPracticeGuess(save, another);
    expect(addPracticeGuess(firstGuess, another)).toBe(firstGuess);
    const win = addPracticeGuess(firstGuess, round.answerId);
    expect(win).toMatchObject({ round: { won: true, settled: true }, roundsWon: 1, winningGuesses: 2 });
    const afterReset = { ...win, roundsWon: 0, winningGuesses: 0 };
    expect(addPracticeGuess(afterReset, round.answerId)).toBe(afterReset);
});
