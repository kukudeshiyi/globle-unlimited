import { useCallback, useContext, useEffect, useState, lazy, Suspense } from "react";
import Game from "./pages/Game";
import Settings from "./pages/Settings";
import Statistics from "./components/Statistics";
import Modal from "./components/Modal";
import { PuzzleRevealPlaceholder } from "./components/PuzzleReveals";
import { ThemeContext } from "./context/ThemeContext";
import { useStorageWarning } from "./hooks/useLocalStorage";
import { getCluePalette } from "./util/colour";
const CapitalsGame = lazy(() => import("./pages/CapitalsGame"));
const PracticeGame = lazy(() => import("./pages/PracticeGame"));
const Archive = lazy(() => import("./pages/Archive"));
const archive = /^\/globle-archive(?:\/index\.html|\/)?$/.test(window.location.pathname);
function App() {
    const capitals = /^\/globle-capitals(?:\/index\.html|\/)?$/.test(window.location.pathname);
    const practice = /^\/globle-practice(?:\/index\.html|\/)?$/.test(window.location.pathname);
    const [modal, setModal] = useState<"statistics" | "settings" | null>(null);
    const { theme } = useContext(ThemeContext);
    const failedStorage = useStorageWarning();
    const close = useCallback(() => { setModal(null); if (["#settings", "#statistics"].includes(window.location.hash))
        window.history.replaceState(archive ? window.history.state : null, "", window.location.pathname + (archive ? window.location.search : "")); }, []);
    const showStats = useCallback(() => setModal("statistics"), []);
    useEffect(() => {
        document.documentElement.dataset.theme = theme.nightMode ? "dark" : "light";
        document.documentElement.classList.toggle("dark", theme.nightMode);
    }, [theme.nightMode]);
    useEffect(() => {
        if (capitals) return;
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
    }, [capitals, theme.highContrast, theme.prideMode]);
    useEffect(() => {
        if (!archive && window.location.search)
            window.history.replaceState(null, "", window.location.pathname + window.location.hash);
        const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-game-action]"));
        const onClick = (e: Event) => setModal((e.currentTarget as HTMLElement).dataset.gameAction as "settings" | "statistics");
        buttons.forEach(b => { b.disabled = false; b.addEventListener("click", onClick); });
        const hash = () => { if (window.location.hash === "#settings")
            setModal("settings");
        else if (!archive && window.location.hash === "#statistics")
            setModal("statistics");
        else
            setModal(null); };
        hash();
        window.addEventListener("hashchange", hash);
        return () => { buttons.forEach(b => b.removeEventListener("click", onClick)); window.removeEventListener("hashchange", hash); };
    }, []);
    return <div className={theme.nightMode ? "dark game-app" : "game-app"}>
        {failedStorage && <p className="storage-warning" role="status">Browser storage is unavailable or contained invalid data. You can still play; progress may not survive a reload.</p>}
        {archive ? <Suspense fallback={null}><Archive/></Suspense> : capitals ? <Suspense fallback={<>
            <div className="globe-loading" role="status">Loading the game… You can read the rules below.</div>
            <PuzzleRevealPlaceholder/>
        </>}>
            <CapitalsGame showStats={showStats} statisticsOpen={modal === "statistics"} closeStatistics={close}/>
        </Suspense> : practice ? <Suspense fallback={<div className="globe-loading practice-loading" role="status">Loading the game… You can read the rules below.</div>}>
            <PracticeGame showStats={showStats} statisticsOpen={modal === "statistics"} closeStatistics={close}/>
        </Suspense> : <Game showStats={showStats}/>}
        {modal === "statistics" && !capitals && !practice && !archive && <Modal title="Your statistics" close={close}><Statistics/></Modal>}
        {modal === "settings" && <Modal title="Game settings" close={close}><Settings capitals={capitals}/></Modal>}
    </div>;
}
export default App;
