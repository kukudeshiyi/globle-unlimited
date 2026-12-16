import { FormEvent, KeyboardEvent, useContext, useRef, useState } from "react";
import { Country } from "../lib/country";
import { answerCountry } from "../util/answer";
import { polygonDistance } from "../util/distance";
import { LocaleContext } from "../i18n/LocaleContext";
import { langNameMap } from "../i18n/locales";
import messages from "../i18n/messages";
import { useLocalStorage } from "../hooks/useLocalStorage";
const countries: Country[] = require("../data/country_data.json").features;
const suggestionCountries = countries.map(({ properties: { NAME, FLAG } }) => ({
    name: NAME,
    flag: /^[a-z]{2}$/i.test(FLAG) ? FLAG.toLowerCase() : undefined,
})).sort((a, b) => a.name.localeCompare(b.name, "en"));
const suggestionsId = "country-suggestions";
const alternatives = require("../data/alternate_names.json");
type GuessAction =
    | { setGuesses: React.Dispatch<React.SetStateAction<Country[]>>; onCountryGuess?: never }
    | { onCountryGuess: (country: Country) => void; setGuesses?: never };
type Props = GuessAction & {
    guesses: Country[];
    win: boolean;
    answer?: Country;
    focusOnMount?: boolean;
    answerLabel?: string;
};
export default function Guesser({ guesses, setGuesses, onCountryGuess, win, answer = answerCountry, focusOnMount, answerLabel }: Props) {
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [suggestionsEnabled] = useLocalStorage("countrySuggestions", false);
    const prefix = name.trim().toLowerCase();
    const suggestions = suggestionsEnabled && showSuggestions && !win && prefix
        ? suggestionCountries.filter(country => country.name.toLowerCase().startsWith(prefix)).slice(0, 5)
        : [];
    const expanded = suggestions.length > 0;
    const activeId = expanded && activeIndex >= 0 ? `${suggestionsId}-${activeIndex}` : undefined;
    const input = useRef<HTMLInputElement>(null);
    const { locale } = useContext(LocaleContext);
    function closeSuggestions() {
        setShowSuggestions(false);
        setActiveIndex(-1);
    }

    function selectSuggestion(country: string) {
        setName(country);
        closeSuggestions();
        input.current?.focus();
    }

    function handleSuggestionKeys(e: KeyboardEvent<HTMLInputElement>) {
        if (!expanded || e.nativeEvent.isComposing)
            return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const lastIndex = suggestions.length - 1;
            const next = e.key === "ArrowDown"
                ? (activeIndex + 1) % suggestions.length
                : activeIndex <= 0 ? lastIndex : activeIndex - 1;
            setActiveIndex(next);
            document.getElementById(`${suggestionsId}-${next}`)?.scrollIntoView?.({ block: "nearest" });
        } else if (e.key === "Escape") {
            e.preventDefault();
            closeSuggestions();
        } else if (e.key === "Enter" && activeId) {
            e.preventDefault();
            selectSuggestion(suggestions[activeIndex].name);
        }
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        if (win)
            return;
        closeSuggestions();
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
        if (onCountryGuess) onCountryGuess(country);
        else setGuesses([...guesses, { ...country, proximity: polygonDistance(country, answer) }]);
        setName("");
        input.current?.focus();
    }
    return <div className="guesser">
        <form onSubmit={submit}>
            <label className="visually-hidden" htmlFor="country-guess">Your next country</label>
            <div className="guess-fields">
                <div className="country-input" style={onCountryGuess && expanded
                    ? { "--suggestion-height": `${suggestions.length * 44 + 6}px` } as React.CSSProperties : undefined}>
                    <input ref={input} id="country-guess" name="country" type="text" value={name}
                        disabled={win} autoFocus={focusOnMount} onChange={e => {
                            setName(e.target.value);
                            setShowSuggestions(suggestionsEnabled);
                            setActiveIndex(-1);
                        }}
                        onBlur={closeSuggestions} onKeyDown={handleSuggestionKeys}
                        placeholder={messages[locale].Game1} autoComplete="off" autoCapitalize="words" spellCheck={false}
                        aria-describedby="guess-feedback" aria-invalid={!!error}
                        role={suggestionsEnabled ? "combobox" : undefined}
                        aria-autocomplete={suggestionsEnabled ? "list" : undefined}
                        aria-expanded={suggestionsEnabled ? expanded : undefined}
                        aria-controls={expanded ? suggestionsId : undefined}
                        aria-activedescendant={activeId} />
                    {expanded && <ul id={suggestionsId} className="country-suggestions" role="listbox" aria-label="Country suggestions">
                        {suggestions.map(({ name, flag }, index) => (
                            <li key={name} id={`${suggestionsId}-${index}`} role="option"
                                aria-selected={index === activeIndex}
                                onMouseDown={e => e.preventDefault()}
                                onClick={() => selectSuggestion(name)}>
                                {flag && <img className="country-suggestion-flag" src={`/flags/${flag}.svg`}
                                    width={24} height={18} alt=""
                                    onError={e => { e.currentTarget.hidden = true; }} />}
                                <span>{name}</span>
                            </li>
                        ))}
                    </ul>}
                </div>
                <button className="primary-button" type="submit" disabled={win}>{messages[locale].Game2}</button>
            </div>
        </form>
        <p id="guess-feedback" role="status" aria-live="polite" className={error ? "error-message" : win ? "success-message" : "muted"}>
            {error || (win ? messages[locale].Game7.replace("{answer}", answerLabel || answer.properties[langNameMap[locale]] || answer.properties.NAME) : guesses.length ? `${guesses.length} guesses. Compare the distances to choose your next country.` : messages[locale].Game3)}
        </p>
    </div>;
}
