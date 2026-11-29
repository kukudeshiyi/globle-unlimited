import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
export default function Settings() {
    const { theme, setTheme } = useContext(ThemeContext);
    // Language switching is temporarily hidden until the translated site copy is complete.
    // Keep the LanguagePicker and i18n foundation in place for a later reintroduction.
    return <div className="settings-options">{([
            ["nightMode", "Dark theme"], ["highContrast", "Colour Blind Mode"], ["prideMode", "Rainbow colors"]
        ] as const).map(([key, label]) => <label className="setting-row" key={key}><span>{label}</span><input type="checkbox" checked={theme[key]} onChange={e => setTheme?.({ ...theme, [key]: e.target.checked })}/></label>)}</div>;
}
