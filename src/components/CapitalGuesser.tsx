import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { Capital } from "../lib/capital";
import { capitalSuggestions, cityDistanceKm, cityFlag, matchCapital } from "../util/capitals";

const listId = "capital-suggestions";
function guessFeedback(guesses: Capital[], answer: Capital, won: boolean) {
    const count = guesses.length;
    if (!count) return "Enter the name of any capital city to make your first guess!";

    const countText = `${count} ${count === 1 ? "guess" : "guesses"}.`;
    if (won) return `${countText} The Mystery Capital is ${answer.city_ascii}!`;
    if (count === 1) return `${countText} Enter your next guess.`;

    const latest = guesses[count - 1];
    const previous = guesses[count - 2];
    const difference = cityDistanceKm(latest, answer) - cityDistanceKm(previous, answer);
    // Allow for floating-point noise on equidistant routes (one millimeter).
    if (Math.abs(difference) < 1e-6) return `${countText} Same distance as your last guess.`;
    return `${countText} ${latest.city_ascii} is ${difference < 0 ? "warmer!" : "cooler."}`;
}

export default function CapitalGuesser({ guesses, answer, onGuess, won }: {
    guesses: Capital[];
    answer: Capital;
    onGuess: (city: Capital) => void;
    won: boolean;
}) {
    const input = useRef<HTMLInputElement>(null);
    const composing = useRef(false);
    const [enabled] = useLocalStorage("capitalSuggestions", false);
    const [value, setValue] = useState("");
    const [message, setMessage] = useState("");
    const [show, setShow] = useState(false);
    const [choices, setChoices] = useState<Capital[]>([]);
    const [active, setActive] = useState(-1);
    const options = show && !won ? choices.length ? choices : enabled ? capitalSuggestions(value) : [] : [];
    const selected = options[active];
    const activeId = selected ? `${listId}-${selected.id}` : undefined;
    useEffect(() => {
        if (activeId) document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
    }, [activeId]);

    function dismiss() {
        setShow(false);
        setActive(-1);
    }

    function select(city: Capital) {
        setValue(city.city_ascii);
        setChoices([]);
        setMessage("");
        input.current?.focus();
        dismiss();
    }

    function keys(event: KeyboardEvent<HTMLInputElement>) {
        if (composing.current || event.nativeEvent.isComposing || event.keyCode === 229) return;
        if (event.key === "Escape" && options.length) {
            event.preventDefault();
            dismiss();
        } else if (event.key === "Enter" && selected) {
            event.preventDefault();
            select(selected);
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            const available = choices.length ? choices : enabled ? capitalSuggestions(value) : [];
            if (!available.length) return;
            event.preventDefault();
            setShow(true);
            setActive(index => event.key === "ArrowDown" ? (index + 1) % available.length
                : index <= 0 ? available.length - 1 : index - 1);
        }
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        if (won || composing.current) return;
        const { city, choices: possible } = matchCapital(value);
        setActive(-1);
        setChoices(possible ?? []);
        if (!city) {
            setMessage(possible?.length ? `Did you mean ${possible.map(item => item.city_ascii).join(", ")}? Select or type a capital, then submit it.`
                : value.trim() ? "That name is not in the primary capital list. Try a capital city." : "Enter a capital city first.");
            input.current?.focus();
            setShow(Boolean(possible?.length));
            return;
        }
        dismiss();
        if (guesses.some(guess => guess.id === city.id)) {
            setMessage(`Already guessed ${city.city_ascii}.`);
            input.current?.select();
            return;
        }
        setMessage("");
        onGuess(city);
        setValue("");
        input.current?.focus();
    }

    return <div className="guesser capital-guesser">
        <form onSubmit={submit}>
            <label className="visually-hidden" htmlFor="capital-guess">Your next capital city</label>
            <div className="guess-fields">
                <div className="country-input">
                    <input ref={input} id="capital-guess" name="capital" autoComplete="off" role="combobox"
                        aria-autocomplete="list" aria-expanded={Boolean(options.length)}
                        aria-controls={options.length ? listId : undefined} aria-activedescendant={activeId}
                        aria-describedby="guess-feedback" aria-invalid={!!message && !won} value={value} disabled={won} placeholder="Enter a capital city"
                        onKeyDown={keys} onFocus={() => setShow(true)} onBlur={dismiss}
                        onCompositionStart={() => { composing.current = true; dismiss(); }}
                        onCompositionEnd={() => { composing.current = false; setShow(true); }}
                        onChange={event => {
                            setValue(event.target.value);
                            setChoices([]);
                            setMessage("");
                            setActive(-1);
                            setShow(!composing.current);
                        }}/>
                    {options.length > 0 && <ul id={listId} className="country-suggestions" role="listbox" aria-label="Capital cities">
                        {options.map(city => <li id={`${listId}-${city.id}`} key={city.id} role="option"
                            aria-selected={city === selected} onMouseDown={event => event.preventDefault()}
                            onClick={() => select(city)}>
                            {cityFlag(city) && <img className="country-suggestion-flag" src={`/flags/${cityFlag(city)}.svg`}
                                width="24" height="18" alt="" onError={event => { event.currentTarget.hidden = true; }}/>}
                            <span>{city.city_ascii} <small className="muted">({city.country})</small></span>
                        </li>)}
                    </ul>}
                </div>
                <button className="primary-button" type="submit" disabled={won}>Guess</button>
            </div>
        </form>
        <p id="guess-feedback" role="status" aria-live="polite" className={won ? "success-message" : message ? "error-message" : "muted"}>
            {(!won && message) || guessFeedback(guesses, answer, won)}
        </p>
    </div>;
}
