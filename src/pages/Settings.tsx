import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import { useLocalStorage } from "../hooks/useLocalStorage";

export default function Settings({ capitals = false }: { capitals?: boolean }) {
    const { theme, setTheme } = useContext(ThemeContext);
    const [suggestionsEnabled, setSuggestionsEnabled] = useLocalStorage(capitals ? "capitalSuggestions" : "countrySuggestions", false);
    // Language switching is temporarily hidden until the translated site copy is complete.
    // Keep the LanguagePicker and i18n foundation in place for a later reintroduction.
    const themeOptions = [
        ["nightMode", "Dark theme"], ["highContrast", "Colour Blind Mode"], ["prideMode", "Rainbow colors"],
    ] as const;
    const visibleThemeOptions = capitals ? themeOptions.slice(0, 1) : themeOptions;
    return <div className="settings-options">
        {visibleThemeOptions.map(([key, label]) => <label className="setting-row" key={key}>
            <span>{label}</span>
            <input type="checkbox" checked={theme[key]} onChange={event => {
                const checked = event.target.checked;
                setTheme?.(current => ({ ...current, [key]: checked }));
            }}/>
        </label>)}
        <label className="setting-row">
            <span>{capitals ? "Capital suggestions" : "Country suggestions"}</span>
            <input type="checkbox" checked={suggestionsEnabled} onChange={e => setSuggestionsEnabled(e.target.checked)}/>
        </label>
    </div>;
}
