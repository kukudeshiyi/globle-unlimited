import { useContext, useState } from "react";
import type { GlobeMethods } from "react-globe.gl";
import { Country } from "../lib/country";
import { answerCountry } from "../util/answer";
import { findCentre, turnGlobe } from "../util/globe";
import { getColour } from "../util/colour";
import { ThemeContext } from "../context/ThemeContext";
import { LocaleContext } from "../i18n/LocaleContext";
import { langNameMap } from "../i18n/locales";
export function formatDistance(meters: number, miles = false) { const value = meters / (miles ? 1609.344 : 1000); return value < 10 ? `< 10 ${miles ? "mi" : "km"}` : `~${(Math.round(value / 10) * 10).toLocaleString("en-US")} ${miles ? "mi" : "km"}`; }
export default function List({ guesses, win, globeRef, answer = answerCountry }: {
    guesses: Country[];
    win: boolean;
    answer?: Country;
    globeRef: React.MutableRefObject<GlobeMethods>;
}) {
    const [sorted, setSorted] = useState(true);
    const [miles, setMiles] = useState(false);
    const { theme } = useContext(ThemeContext);
    const { locale } = useContext(LocaleContext);
    if (!guesses.length) return null;
    const answerName = answer.properties.NAME;
    const ordered = [...guesses].sort((a, b) => a.properties.NAME === answerName ? -1 : b.properties.NAME === answerName ? 1 : a.proximity - b.proximity);
    const items = sorted ? ordered : guesses;
    return <><div className="results-title">
        <p className="results-label" id="guess-list-label">Your guesses <span className="guess-count">{guesses.length}</span></p>
        <button className="text-button" onClick={() => setMiles(!miles)} aria-label={`Show distances in ${miles ? "kilometers" : "miles"}`}>{miles ? "mi → km" : "km → mi"}</button>
    </div>{!guesses.length ? <div className="empty-guesses"><span aria-hidden="true">◎</span><p>Start anywhere in the world.</p><p className="muted">Your guesses and their distances will appear here.</p></div> : <><button className="text-button sort-button" onClick={() => setSorted(!sorted)}>Sort by {sorted ? "guess order" : "distance"}</button><ol className="guess-list" aria-labelledby="guess-list-label">{items.map(country => {
        const { NAME, FLAG } = country.properties;
        const name = country.properties[langNameMap[locale]] || NAME;
        const correct = NAME === answerName;
        const flag = /^[a-z]{2}$/i.test(FLAG) ? FLAG.toLowerCase() : undefined;

        return <li key={NAME}>
            <span className="guess-color" aria-hidden="true"
                style={{ background: getColour(country, answer, theme.highContrast, theme.prideMode) }} />
            <button onClick={() => turnGlobe(findCentre(country), globeRef, "zoom")} aria-label={`Locate ${name} on globe`}>
                {flag && <img src={`/flags/${flag}.svg`} width={24} height={18} alt=""
                    onError={e => { e.currentTarget.hidden = true; }} />}
                <span>{name}</span>
            </button>
            <span className={correct ? "success-message distance" : "distance"}>
                {correct ? "Correct!" : formatDistance(country.proximity, miles)}
            </span>
        </li>;
    })}</ol><p className="muted closest-label">{win ? "Answer found" : `Closest so far: ${ordered[0].properties[langNameMap[locale]] || ordered[0].properties.NAME}`}</p></>}</>;
}
