import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { GlobeMethods } from "react-globe.gl";
import CapitalGuesser from "../components/CapitalGuesser";
import CapitalResults from "../components/CapitalResults";
import GlobeBoundary from "../components/GlobeBoundary";
import Modal from "../components/Modal";
import { PuzzleRevealControls } from "../components/PuzzleReveals";
import { StatisticsPanel } from "../components/Statistics";
import { useCapitalStorage } from "../hooks/useCapitalStorage";
import type { Capital } from "../lib/capital";
import { capitalForDay, capitalsById } from "../util/capitals";
import { capitalEmoji } from "../util/capitalColour";
import { recordCapitalWin, resetCapitalStats, shareCapitalResult, summarizeCapitalStats } from "../util/capitalStats";
import { today, previousDay } from "../util/dates";

const CapitalsGlobe = lazy(() => import("../components/CapitalsGlobe"));
const yesterday = previousDay(today);
const answer = capitalForDay(today);
const previousAnswer = capitalForDay(yesterday);

export default function CapitalsGame({ showStats, statisticsOpen, closeStatistics }: {
    showStats: () => void;
    statisticsOpen: boolean;
    closeStatistics: () => void;
}) {
    const [{ progress: saved, stats }, save] = useCapitalStorage(today);
    const guesses = useMemo(() => {
        const restored: Capital[] = [];
        if (saved.day === today) {
            for (const id of Array.from(new Set(saved.ids))) {
                const city = capitalsById.get(id);
                if (city) restored.push(city);
                if (id === answer.id) break;
            }
        }
        return restored;
    }, [saved]);
    const [globeAvailable, setGlobeAvailable] = useState(false);
    const globeRef = useRef<GlobeMethods>(null!);
    const won = guesses.some(city => city.id === answer.id);

    useEffect(() => {
        const hash = window.location.hash.slice(1);
        if (["show-hint", "reveal-today", "reveal-yesterday"].includes(hash)) {
            document.getElementById(hash)?.scrollIntoView?.();
        }
    }, []);

    return <>
        <CapitalGuesser guesses={guesses} answer={answer} won={won} onGuess={city => save(current => {
            const { ids } = current.progress;
            if (ids.includes(answer.id) || ids.includes(city.id)) return current;
            const nextIds = [...ids, city.id];
            return {
                progress: { day: today, ids: nextIds },
                stats: city.id === answer.id ? recordCapitalWin(current.stats, today, nextIds.length) : current.stats,
            };
        })}/>
        <div className="play-layout">
            <div className="globe-stage">
                <GlobeBoundary><Suspense fallback={<div className="globe-loading" role="status">Loading the globe… You can already enter a guess.</div>}>
                    <CapitalsGlobe guesses={guesses} answer={answer} globeRef={globeRef} onAvailability={setGlobeAvailable}/>
                </Suspense></GlobeBoundary>
            </div>
            <PuzzleRevealControls day={today} previousDate={yesterday} answer={answer.city_ascii} previousAnswer={previousAnswer.city_ascii}/>
            {guesses.length > 0 && <CapitalResults guesses={guesses} answer={answer} showStats={showStats}
                globeRef={globeRef} globeAvailable={globeAvailable}/>}
        </div>
        {statisticsOpen && <Modal title="Your statistics" close={closeStatistics}>
            <StatisticsPanel stats={summarizeCapitalStats(stats, today)} day={today} count={stats.wins[today]}
                shareTitle="Globle Capitals" shareText={count => shareCapitalResult(today, count, capitalEmoji(guesses, answer))}
                onReset={() => save(current => ({
                    ...current,
                    stats: resetCapitalStats(current.stats, current.progress.ids.includes(answer.id) ? today : undefined),
                }))}/>
        </Modal>}
    </>;
}
