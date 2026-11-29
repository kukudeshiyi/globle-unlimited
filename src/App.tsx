import { useCallback, useContext, useEffect, useState } from "react";
import Game from "./pages/Game";
import Settings from "./pages/Settings";
import Statistics from "./components/Statistics";
import Modal from "./components/Modal";
import { ThemeContext } from "./context/ThemeContext";
import { useStorageWarning } from "./hooks/useLocalStorage";
import { getCluePalette } from "./util/colour";
function App() {
    const [modal, setModal] = useState<"statistics" | "settings" | null>(null);
    const { theme } = useContext(ThemeContext);
    const failedStorage = useStorageWarning();
    const close = useCallback(() => { setModal(null); if (["#settings", "#statistics"].includes(window.location.hash))
        window.history.replaceState(null, "", "/"); }, []);
    const showStats = useCallback(() => setModal("statistics"), []);
    useEffect(() => {
        document.documentElement.dataset.theme = theme.nightMode ? "dark" : "light";
        document.documentElement.classList.toggle("dark", theme.nightMode);
    }, [theme.nightMode]);
    useEffect(() => {
        const palette = getCluePalette(theme.highContrast, theme.prideMode);
        const root = document.documentElement;
        root.dataset.clueMode = palette.mode;
        ["far", "midFar", "mid", "midClose", "close"].forEach((name, index) => {
            root.style.setProperty(`--clue-${name}`, palette.stops[index]);
        });
        document.querySelectorAll<HTMLElement>("[data-clue-reading-copy]").forEach(element => {
            element.textContent = palette.readingCopy;
        });
        document.querySelectorAll<HTMLElement>("[data-clue-example-copy]").forEach(element => {
            element.textContent = palette.exampleCopy;
        });
    }, [theme.highContrast, theme.prideMode]);
    useEffect(() => {
        if (window.location.search)
            window.history.replaceState(null, "", "/" + window.location.hash);
        const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-game-action]"));
        const onClick = (e: Event) => setModal((e.currentTarget as HTMLElement).dataset.gameAction as "settings" | "statistics");
        buttons.forEach(b => { b.disabled = false; b.addEventListener("click", onClick); });
        const hash = () => { if (window.location.hash === "#settings")
            setModal("settings");
        else if (window.location.hash === "#statistics")
            setModal("statistics");
        else
            setModal(null); };
        hash();
        window.addEventListener("hashchange", hash);
        return () => { buttons.forEach(b => b.removeEventListener("click", onClick)); window.removeEventListener("hashchange", hash); };
    }, []);
    return <div className={theme.nightMode ? "dark game-app" : "game-app"}>{failedStorage && <p className="storage-warning" role="status">Browser storage is unavailable or contained invalid data. You can still play; progress may not survive a reload.</p>}<Game showStats={showStats}/>{modal && <Modal title={modal === "statistics" ? "Your statistics" : "Game settings"} close={close}>{modal === "statistics" ? <Statistics /> : <Settings />}</Modal>}</div>;
}
export default App;
