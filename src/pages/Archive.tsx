import { FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import config from "../data/archive-config.json";
import { answerForDay } from "../util/answer";
import { archiveDateError, archiveEnd, archiveStart, formatArchiveDay, recentArchiveDays } from "../util/archive";
import ArchivePuzzle from "./ArchivePuzzle";

function readLocation(end: string) {
    const values = new URLSearchParams(window.location.search).getAll("date");
    if (!values.length) return { day: "", error: "" };
    const error = archiveDateError(values.length === 1 ? values[0] : "", end);
    return { day: error ? "" : values[0], error };
}

function PuzzleRow({ day, result, onPlay }: { day: string; result?: boolean; onPlay: (day: string, id: string) => void }) {
    const [revealed, reveal] = useState(false);
    const id = `archive-${result ? "result" : "recent"}-${day}`;
    return <div className="archive-row">
        <div className="archive-row-main">
            <span>{result && "Puzzle for "}<time dateTime={day}>{formatArchiveDay(day)}</time></span>
            <div className="archive-actions">
                <button className="text-button" id={`${id}-play`} type="button" onClick={() => onPlay(day, `${id}-play`)}>Play</button>
                <button className="text-button" type="button" aria-expanded={revealed} aria-controls={`${id}-answer`} onClick={() => reveal(!revealed)}>
                    {revealed ? "Hide answer" : "Show answer"}
                </button>
            </div>
        </div>
        <div id={`${id}-answer`} aria-live="polite">{revealed && <p>Answer: <strong>{answerForDay(day).properties.NAME}</strong></p>}</div>
    </div>;
}

export default function Archive() {
    const [end, setEnd] = useState(archiveEnd);
    const [location, setLocation] = useState(() => readLocation(end));
    const [input, setInput] = useState(location.day);
    const [result, setResult] = useState("");
    const [error, setError] = useState("");
    const dateInput = useRef<HTMLInputElement>(null);
    const context = useRef<HTMLParagraphElement>(null);
    const lastPlay = useRef("");
    const nextFocus = useRef<"game" | "list" | null>(null);
    const available = end >= archiveStart;
    const days = recentArchiveDays(end);

    useEffect(() => {
        function refreshBounds() {
            const bound = archiveEnd();
            if (bound === end) return;
            setEnd(bound);
            setError("");
            setLocation(previous => previous.error ? { ...previous, error: "" } : previous);
        }
        function readHistory() {
            const bound = archiveEnd();
            const next = readLocation(bound);
            nextFocus.current = next.day ? "game" : "list";
            setEnd(bound);
            setLocation(next);
        }
        window.addEventListener("focus", refreshBounds);
        document.addEventListener("visibilitychange", refreshBounds);
        window.addEventListener("popstate", readHistory);
        return () => {
            window.removeEventListener("focus", refreshBounds);
            document.removeEventListener("visibilitychange", refreshBounds);
            window.removeEventListener("popstate", readHistory);
        };
    }, [end]);

    useLayoutEffect(() => {
        document.getElementById("archive-static")?.remove();
    }, []);

    useLayoutEffect(() => {
        if (nextFocus.current === "game") context.current?.focus();
        if (nextFocus.current === "list") {
            const target = document.getElementById(lastPlay.current) || (dateInput.current?.disabled ? document.getElementById("archive-find") : dateInput.current);
            target?.focus();
        }
        nextFocus.current = null;
    }, [location]);

    function find(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const bound = archiveEnd();
        setEnd(bound);
        const problem = archiveDateError(input, bound);
        setLocation({ day: "", error: "" });
        setError(problem);
        setResult(problem ? "" : input);
    }

    function play(day: string, id: string) {
        const bound = archiveEnd();
        setEnd(bound);
        const problem = archiveDateError(day, bound);
        if (problem) {
            setResult("");
            setError(problem);
            return;
        }
        lastPlay.current = id;
        nextFocus.current = "game";
        if (window.location.search) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.hash);
        window.history.pushState({ archiveList: true }, "", `${window.location.pathname}?date=${day}`);
        setLocation({ day, error: "" });
        setError("");
    }

    function back() {
        if (window.history.state?.archiveList) {
            window.history.back();
            return;
        }
        window.history.replaceState(null, "", window.location.pathname);
        nextFocus.current = "list";
        setEnd(archiveEnd());
        setLocation({ day: "", error: "" });
    }

    const feedback = error || location.error;
    return <>
        <div hidden={Boolean(location.day)}>
            <h2 id="archive-find" tabIndex={-1}>{config.findHeading}</h2>
            {available && <p id="archive-date-range">Available dates: {formatArchiveDay(archiveStart)} to {formatArchiveDay(end)}.</p>}
            <form className="archive-form" onSubmit={find} noValidate>
                <div className="archive-date-field">
                    <label htmlFor="archive-date">{config.dateLabel}</label>
                    <input id="archive-date" ref={dateInput} type="date" min={archiveStart} max={available ? end : undefined}
                        disabled={!available} required value={input} aria-invalid={Boolean(feedback)}
                        aria-describedby={available ? "archive-date-range archive-feedback" : "archive-feedback"} onChange={e => {
                            setInput(e.target.value);
                            setError("");
                            if (location.error) setLocation({ day: "", error: "" });
                        }}/>
                </div>
                <button className="primary-button" type="submit" disabled={!available}>{config.findButton}</button>
            </form>
            <div id="archive-feedback" role="status">{!available ? "No archived puzzles are available yet." : feedback}</div>
            {result && !archiveDateError(result, end) && <PuzzleRow key={result} day={result} result onPlay={play}/>}
            <h2>{config.recentHeading}</h2>
            <p>{config.recentDescription}</p>
            {days.length > 0 && <ul className="archive-days">{days.map(day => <li key={day}><PuzzleRow day={day} onPlay={play}/></li>)}</ul>}
        </div>
        {location.day && <>
            <div className="archive-context">
                <p ref={context} tabIndex={-1}>Archived puzzle: <time dateTime={location.day}>{formatArchiveDay(location.day)}</time></p>
                <button className="text-button" type="button" onClick={back}>Back to archive</button>
            </div>
            <ArchivePuzzle key={location.day} day={location.day}/>
        </>}
    </>;
}
