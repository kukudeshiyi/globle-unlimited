import { FormEvent, useContext, useRef, useState } from "react";
import { Country } from "../lib/country";
import { answerCountry, answerName } from "../util/answer";
import { polygonDistance } from "../util/distance";
import { LocaleContext } from "../i18n/LocaleContext";
import { langNameMap } from "../i18n/locales";
import messages from "../i18n/messages";
const countries: Country[] = require("../data/country_data.json").features;
const alternatives = require("../data/alternate_names.json");
type Props = {
    guesses: Country[];
    setGuesses: React.Dispatch<React.SetStateAction<Country[]>>;
    win: boolean;
};
export default function Guesser({ guesses, setGuesses, win }: Props) {
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const input = useRef<HTMLInputElement>(null);
    const { locale } = useContext(LocaleContext);
    function submit(e: FormEvent) {
        e.preventDefault();
        if (win)
            return;
        const normalized = name.trim().toLowerCase().replace(/&/g, "and").replace(/^st\s/g, "st. ");
        const alias = alternatives[locale]?.find((a: {
            alternative: string;
            real: string;
        }) => a.alternative === normalized);
        const key = alias?.real || normalized;
        const country = countries.find(c => [c.properties.NAME, c.properties.NAME_LONG, c.properties.ADMIN, c.properties.ABBREV, c.properties.ABBREV.replace(/\./g, ""), c.properties.NAME.replace(/-/g, " "), c.properties.BRK_NAME, c.properties.NAME_SORT, c.properties[langNameMap[locale]]].some(n => n?.toLowerCase() === key));
        if (!country) {
            setError(messages[locale].Game5);
            input.current?.select();
            return;
        }
        if (guesses.some(c => c.properties.NAME === country.properties.NAME)) {
            setError(messages[locale].Game6);
            input.current?.select();
            return;
        }
        setError("");
        setGuesses([...guesses, { ...country, proximity: polygonDistance(country, answerCountry) }]);
        setName("");
        input.current?.focus();
    }
    return <div className="guesser"><form onSubmit={submit}><label className="visually-hidden" htmlFor="country-guess">Your next country</label><div className="guess-fields"><input ref={input} id="country-guess" name="country" type="text" value={name} disabled={win} onChange={e => setName(e.target.value)} placeholder={messages[locale].Game1} autoComplete="off" autoCapitalize="words" spellCheck={false} aria-describedby="guess-feedback" aria-invalid={!!error}/><button className="primary-button" type="submit" disabled={win}>{messages[locale].Game2}</button></div></form><p id="guess-feedback" role="status" aria-live="polite" className={error ? "error-message" : win ? "success-message" : "muted"}>{error || (win ? messages[locale].Game7.replace("{answer}", answerCountry.properties[langNameMap[locale]] || answerName) : guesses.length ? `${guesses.length} guesses. Compare the distances to choose your next country.` : messages[locale].Game3)}</p></div>;
}
