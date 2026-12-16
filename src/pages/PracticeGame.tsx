import { lazy, Suspense, useMemo, useRef, useState } from "react";
import type { GlobeMethods } from "react-globe.gl";
import type { Country } from "../lib/country";
import GlobeBoundary from "../components/GlobeBoundary";
import Guesser from "../components/Guesser";
import List from "../components/List";
import Modal from "../components/Modal";
import { usePracticeStorage } from "../hooks/usePracticeStorage";
import { usePracticeDistances } from "../hooks/usePracticeDistances";
import { addPracticeGuess, newPracticeRound, practiceCountries } from "../util/practice";
import type { PracticeSave } from "../util/practice";

const Globe = lazy(() => import("../components/Globe"));

function PracticeStatistics({ save, onReset }: { save: PracticeSave; onReset: () => void }) {
    const resetButton = useRef<HTMLButtonElement>(null);
    const closeConfirmation = () => { setConfirming(false); resetButton.current?.focus(); };
    const [confirming, setConfirming] = useState(false);
    const [message, setMessage] = useState("");
    const { roundsWon, winningGuesses } = save;
    const average = roundsWon ? (winningGuesses / roundsWon).toFixed(2) : "—";
    return <>
        <p className="muted">Personal practice records in this browser.</p>
        <table className="stats-table"><tbody>
            <tr><th scope="row">Rounds won</th><td>{roundsWon}</td></tr>
            <tr><th scope="row">Average guesses</th><td>{average}</td></tr>
        </tbody></table>
        <div className="button-row"><button className="text-button" ref={resetButton} aria-expanded={confirming} onClick={() => {
            setMessage("");
            setConfirming(true);
        }}>Reset statistics</button></div>
        {confirming && <div className="reset-confirm">
            <p>Erase your practice statistics in this browser? Your current round stays saved.</p>
            <div className="button-row">
                <button onClick={() => { onReset(); closeConfirmation(); setMessage("Statistics erased."); }}>Erase statistics</button>
                <button onClick={closeConfirmation}>Keep records</button>
            </div>
        </div>}
        <p role="status">{message}</p>
    </>;
}

export default function PracticeGame({ showStats, statisticsOpen, closeStatistics }: {
    showStats: () => void;
    statisticsOpen: boolean;
    closeStatistics: () => void;
}) {
    const [save, store] = usePracticeStorage();
    const focusRound = useRef<string>();
    const globeRef = useRef<GlobeMethods>(null!);
    const round = save?.round;
    const answer = round && practiceCountries.get(round.answerId);
    const guessIds = round?.guesses;
    const distances = usePracticeDistances(round?.id, answer, guessIds);
    const guesses = useMemo(() => (guessIds ?? []).map(id => practiceCountries.get(id)!), [guessIds]);
    const measured = useMemo(() => guesses.flatMap(country => {
        const proximity = distances?.[country.properties.NAME];
        return proximity === undefined ? [] : [{ ...country, proximity }];
    }), [guesses, distances]);

    if (!round || !answer || !save) return <div className="globe-loading practice-loading" role="status">Loading the game… You can read the rules below.</div>;
    const answerLabel = answer.properties.NAME_LONG || answer.properties.NAME;
    const roundId = round.id;

    function changeRoundFlag(flag: "hint" | "revealed") {
        void store(current => current.round.id === roundId
            ? { ...current, round: { ...current.round, [flag]: !current.round[flag] } }
            : current);
    }

    function submitGuess(country: Country) {
        void store(current => current.round.id === roundId
            ? addPracticeGuess(current, country.properties.NAME)
            : current);
    }

    function nextRound() {
        void store(current => {
            if (current.round.id !== roundId) return current;
            const next = newPracticeRound(current.round.answerId);
            focusRound.current = next.id;
            return { ...current, round: next };
        }).then(() => document.getElementById("country-guess")?.focus());
    }

    return <>
        <Guesser key={round.id} guesses={guesses} onCountryGuess={submitGuess} answerLabel={answerLabel} win={round.won} answer={answer}
            focusOnMount={focusRound.current === round.id}/>
        <div className="play-layout">
            <div className="globe-stage"><GlobeBoundary><Suspense fallback={<div className="globe-loading" role="status">Loading the globe… You can already enter a guess.</div>}>
                <Globe guesses={measured} globeRef={globeRef} answer={answer}/>
            </Suspense></GlobeBoundary></div>
            <div className="puzzle-reveals">
                <div className="puzzle-reveal-actions" role="group" aria-label="Practice round controls"
                    onMouseDown={event => {
                        // Keep the buttons in place until the click when suggestions are open.
                        if (event.button === 0 && document.activeElement?.id === "country-guess") event.preventDefault();
                    }}>
                    <button type="button" className="text-button" aria-expanded={round.hint} aria-controls="practice-hint"
                        onClick={event => { event.currentTarget.focus(); changeRoundFlag("hint"); }}>{round.hint ? "Hide hint" : "Show hint"}</button>
                    <button type="button" className="text-button" aria-expanded={round.revealed} aria-controls="practice-answer"
                        onClick={event => { event.currentTarget.focus(); changeRoundFlag("revealed"); }}>{round.revealed ? "Hide answer" : "Reveal answer"}</button>
                    <button type="button" className="text-button" onClick={nextRound}>New round</button>
                </div>
                <div className="puzzle-reveal-results" aria-live="polite">
                    <p id="practice-hint" hidden={!round.hint}>{round.hint && <>The country’s name starts with <strong>{answerLabel[0]}</strong>.</>}</p>
                    <p id="practice-answer" hidden={!round.revealed}>{round.revealed && <>The answer is <strong>{answerLabel}</strong>.</>}</p>
                </div>
            </div>
            {guesses.length > 0 && <div className="results-panel">
                {guesses.length !== measured.length && <p className="muted" role="status">Calculating distances…</p>}
                <List key={round.id} guesses={measured} win={round.won} globeRef={globeRef} answer={answer}/>
                {round.won && <div className="win-card">
                    <p>You found it in {guesses.length} {guesses.length === 1 ? "guess" : "guesses"}.</p>
                    <button className="primary-button" onClick={showStats}>View statistics</button>
                </div>}
            </div>}
        </div>
        {statisticsOpen && <Modal title="Your statistics" close={closeStatistics}>
            <PracticeStatistics save={save} onReset={() => { void store(current => ({ ...current, roundsWon: 0, winningGuesses: 0 })); }}/>
        </Modal>}
    </>;
}
