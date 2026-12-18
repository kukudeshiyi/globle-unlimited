import { useState } from "react";
import { answerForDay, answerName } from "../util/answer";
import { previousDay, today } from "../util/dates";

const yesterday = previousDay(today);

export default function PuzzleReveals() {
    return <PuzzleRevealControls day={today} previousDate={yesterday} answer={answerName}
        previousAnswer={answerForDay(yesterday).properties.NAME}/>;
}

export function PuzzleRevealPlaceholder() {
    return <div className="puzzle-reveal-actions" role="group" aria-label="Hints and answers">
        <button id="show-hint" className="text-button" type="button" disabled>Show hint</button>
        <button id="reveal-today" className="text-button" type="button" disabled>Reveal today’s answer</button>
        <button id="reveal-yesterday" className="text-button" type="button" disabled>Reveal yesterday’s answer</button>
    </div>;
}

export function PuzzleRevealControls({ day, previousDate, answer, previousAnswer, archive }: {
    day: string;
    previousDate?: string;
    answer: string;
    previousAnswer?: string;
    archive?: boolean;
}) {
    const [showHint, setShowHint] = useState(false);
    const [showToday, setShowToday] = useState(false);
    const [showYesterday, setShowYesterday] = useState(false);

    return <div className="puzzle-reveals">
        <div className="puzzle-reveal-actions" role="group" aria-label="Hints and answers">
            <button id="show-hint" className="text-button" type="button" aria-expanded={showHint}
                aria-controls="puzzle-hint" onClick={() => setShowHint(!showHint)}>
                {showHint ? "Hide hint" : "Show hint"}
            </button>
            <button id="reveal-today" className="text-button" type="button" aria-expanded={showToday}
                aria-controls="puzzle-answer-today" onClick={() => setShowToday(!showToday)}>
                {archive ? (showToday ? "Hide answer" : "Show answer") : (showToday ? "Hide today’s answer" : "Reveal today’s answer")}
            </button>
            {previousDate && <button id="reveal-yesterday" className="text-button" type="button" aria-expanded={showYesterday}
                aria-controls="puzzle-answer-yesterday" onClick={() => setShowYesterday(!showYesterday)}>
                {showYesterday ? "Hide yesterday’s answer" : "Reveal yesterday’s answer"}
            </button>}
        </div>
        <div className="puzzle-reveal-results" aria-live="polite">
            <div id="puzzle-hint">{showHint && <p>First letter: <strong>{answer[0]}</strong></p>}</div>
            <div id="puzzle-answer-today">{showToday && <p>{archive ? "Answer" : <time dateTime={day}>{day}</time>}: <strong>{answer}</strong></p>}</div>
            {previousDate && <div id="puzzle-answer-yesterday">{showYesterday && <p><time dateTime={previousDate}>{previousDate}</time>: <strong>{previousAnswer}</strong></p>}</div>}
        </div>
    </div>;
}
