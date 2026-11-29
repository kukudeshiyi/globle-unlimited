import { useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { Stats } from "../lib/localStorage";
import { dateDiffInDays, today } from "../util/dates";
import { firstStats, shareResult } from "../util/statistics";
export default function Statistics() {
    const [stats, storeStats] = useLocalStorage<Stats>("statistics", firstStats);
    const [message, setMessage] = useState("");
    const [reset, setReset] = useState(false);
    const completed = stats.lastWin === today;
    const count = completed ? stats.usedGuesses[stats.usedGuesses.length - 1] : null;
    const currentStreak = dateDiffInDays(stats.lastWin, today) > 1 ? 0 : stats.currentStreak;
    const average = stats.usedGuesses.length ? (stats.usedGuesses.reduce((a, b) => a + b, 0) / stats.usedGuesses.length).toFixed(2) : "—";
    const rows = [["Puzzle date", today], ["Last win", stats.gamesWon ? stats.lastWin : "—"], ["This puzzle's guesses", count ?? "—"], ["Games won", stats.gamesWon], ["Current streak", currentStreak], ["Longest streak", stats.maxStreak], ["Average guesses", average]];
    async function share() {
        if (!count)
            return;
        const text = shareResult(today, count, stats.emojiGuesses);
        try {
            if (navigator.share) {
                await navigator.share({ title: "Globle Unlimited", text });
                setMessage("Result shared.");
            }
            else if (navigator.clipboard) {
                await navigator.clipboard.writeText(text);
                setMessage("Result copied.");
            }
            else
                setMessage("Sharing is unavailable in this browser.");
        }
        catch (e) {
            setMessage(e instanceof Error && e.name === "AbortError" ? "Sharing cancelled." : "Could not share. Please try again.");
        }
    }
    return <><p className="muted">Personal records in this browser. There is no global leaderboard.</p><table className="stats-table"><tbody>{rows.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody></table><div className="button-row"><button className="primary-button" disabled={!completed} onClick={share}>Share result</button><button className="text-button" onClick={() => setReset(true)}>Reset statistics</button></div>{reset && <div className="reset-confirm"><p>Erase your statistics in this browser? Your current puzzle stays saved.</p><div className="button-row"><button onClick={() => { storeStats(firstStats); setReset(false); setMessage("Statistics erased."); }}>Erase statistics</button><button onClick={() => setReset(false)}>Keep records</button></div></div>}<p role="status">{message}</p></>;
}
