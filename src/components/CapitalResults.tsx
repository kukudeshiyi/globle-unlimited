import { useState } from "react";
import type { GlobeMethods } from "react-globe.gl";
import type { Capital } from "../lib/capital";
import { capitalColor } from "../util/capitalColour";
import { cityDistanceKm, cityFlag } from "../util/capitals";
import { formatDistance } from "./List";
import { turnGlobe } from "../util/globe";

export default function CapitalResults({ guesses, answer, globeRef, globeAvailable, showStats }: {
    guesses: Capital[];
    answer: Capital;
    globeRef: React.MutableRefObject<GlobeMethods>;
    globeAvailable: boolean;
    showStats: () => void;
}) {
    const [sorted, setSorted] = useState(true);
    const [miles, setMiles] = useState(false);
    const entries = guesses.map(city => ({ city, km: cityDistanceKm(city, answer), correct: city.id === answer.id }));
    const ordered = [...entries].sort((a, b) => Number(b.correct) - Number(a.correct) || a.km - b.km);
    const won = ordered[0].correct;
    return <div className="results-panel">
        <div className="results-title">
            <p className="results-label">Your guesses</p>
            <button className="text-button" onClick={() => setMiles(!miles)}
                aria-label={`Show distances in ${miles ? "kilometers" : "miles"}`}>{miles ? "mi → km" : "km → mi"}</button>
        </div>
        <button className="text-button sort-button" onClick={() => setSorted(!sorted)}>Sort by {sorted ? "guess order" : "distance"}</button>
        <ol className="guess-list">
            {(sorted ? ordered : entries).map(({ city, km, correct }) => {
                const flag = cityFlag(city);
                return <li key={city.id}>
                    <span className="guess-color" aria-hidden="true" style={{ background: capitalColor(city, answer) }}/>
                    <button disabled={!globeAvailable} aria-label={`Locate ${city.city_ascii} on globe`}
                        onClick={() => turnGlobe({ lat: city.lat, lng: city.lng, altitude: 1.5 }, globeRef, "zoom")}>
                        {flag && <img src={`/flags/${flag}.svg`} width={24} height={18} alt=""
                            onError={event => { event.currentTarget.hidden = true; }}/>}
                        <span>{city.city_ascii}</span>
                    </button>
                    <span className={correct ? "success-message distance" : "distance"}>{correct ? "Correct!" : formatDistance(km * 1000, miles)}</span>
                </li>;
            })}
        </ol>
        <p className="muted closest-label">{won ? "Answer found" : `Closest so far: ${ordered[0].city.city_ascii}`}</p>
        {won && <div className="win-card">
            <button className="primary-button" onClick={showStats}>View statistics &amp; share</button>
            <p className="muted">A new puzzle is available after midnight in your local time. Refresh then to start it.</p>
        </div>}
    </div>;
}
