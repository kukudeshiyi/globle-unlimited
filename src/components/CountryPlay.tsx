import { lazy, ReactNode, Suspense, useRef } from "react";
import type { GlobeMethods } from "react-globe.gl";
import Guesser from "./Guesser";
import List from "./List";
import GlobeBoundary from "./GlobeBoundary";

const Globe = lazy(() => import("./Globe"));

export default function CountryPlay({ guesses, win, answer, reveals, completion, focusOnMount, ...guessAction }:
    Parameters<typeof Guesser>[0] & { reveals: ReactNode; completion: ReactNode }) {
    const globeRef = useRef<GlobeMethods>(null!);
    return <>
        <Guesser {...guessAction} guesses={guesses} win={win} answer={answer} focusOnMount={focusOnMount}/>
        <div className="play-layout">
            <div className="globe-stage"><GlobeBoundary><Suspense fallback={<div className="globe-loading" role="status">Loading the globe… You can already enter a guess.</div>}>
                <Globe guesses={guesses} globeRef={globeRef} answer={answer}/>
            </Suspense></GlobeBoundary></div>
            {reveals}
            {guesses.length > 0 && <div className="results-panel">
                <List guesses={guesses} win={win} globeRef={globeRef} answer={answer}/>
                {win && <div className="win-card"><p>You found it in {guesses.length} {guesses.length === 1 ? "guess" : "guesses"}.</p>{completion}</div>}
            </div>}
        </div>
    </>;
}
