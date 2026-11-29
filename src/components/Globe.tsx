import { useContext, useEffect, useRef, useState } from "react";
import ReactGlobe, { GlobeMethods } from "react-globe.gl";
import { Country } from "../lib/country";
import { answerCountry } from "../util/answer";
import { findCentre, globeImg, turnGlobe } from "../util/globe";
import { ThemeContext } from "../context/ThemeContext";
import { getColour } from "../util/colour";
const territoryData: Country[] = require("../data/territories.json").features;
type Props = {
    guesses: Country[];
    globeRef: React.MutableRefObject<GlobeMethods>;
};
const ZOOM_SPEED = 1;
export default function Globe({ guesses, globeRef }: Props) {
    // State
    const [places, setPlaces] = useState(guesses);
    // Theme
    const { nightMode, prideMode, highContrast } = useContext(ThemeContext).theme;
    const outerRef = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState(320);
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const resize = new ResizeObserver(entries => setSize(Math.max(1, Math.floor(entries[0].contentRect.width))));
        if (outerRef.current)
            resize.observe(outerRef.current);
        return () => resize.disconnect();
    }, []);
    useEffect(() => {
        if (ready)
            return;
        const timer = setTimeout(() => setFailed(true), 20000);
        return () => clearTimeout(timer);
    }, [ready]);
    useEffect(() => {
        const canvas = outerRef.current?.querySelector("canvas");
        const lost = () => setFailed(true);
        canvas?.addEventListener("webglcontextlost", lost);
        return () => canvas?.removeEventListener("webglcontextlost", lost);
    }, [ready]);
    const extraStyle = { width: `${size}px`, height: `${size}px`, clipPath: "circle(50% at 50% 50%)" };
    // On first render
    useEffect(() => {
        if (!globeRef.current)
            return;
        const controls: any = globeRef.current.controls();
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1;
        globeRef.current.pointOfView({ lat: 0, lng: 0, altitude: 1.5 });
    }, [globeRef, ready]);
    // After each guess
    useEffect(() => {
        // Add territories to guesses to make shapes
        const territories: Country[] = [];
        guesses.forEach((guess) => {
            const foundTerritories = territoryData.filter((territory) => {
                return guess.properties.NAME === territory.properties.SOVEREIGNT;
            });
            if (foundTerritories)
                territories.push(...foundTerritories);
        });
        setPlaces(guesses.concat(territories));
        // Turn globe to new spot
        const newGuess = [...guesses].pop();
        if (newGuess) {
            if (!globeRef.current)
                return;
            const controls: any = globeRef.current.controls();
            controls.autoRotate = false;
            const newSpot = findCentre(newGuess);
            turnGlobe(newSpot, globeRef, "zoom");
        }
    }, [guesses, globeRef, ready]);
    // Stop rotate on drag
    const containerRef = useRef<HTMLDivElement>(null!);
    useEffect(() => {
        if (!globeRef.current)
            return;
        const controls: any = globeRef.current.controls();
        const node = containerRef.current;
        const stop = () => { controls.autoRotate = false; };
        node?.addEventListener("mouseup", stop);
        node?.addEventListener("touchend", stop);
        return () => { node?.removeEventListener("mouseup", stop); node?.removeEventListener("touchend", stop); };
    }, [globeRef, ready]);
    // Polygon colour
    function polygonColour(country: Country) {
        return getColour(country, answerCountry, highContrast, prideMode);
    }
    // Label colour
    function getLabel(country: Country) {
        const name = country.properties.ADMIN;
        const prox = country.proximity;
        const dayColour = prox < 750000 ? "gray-300" : "gray-900";
        const nightColour = "gray-300";
        const label = `<b class="text-${dayColour} dark:text-${nightColour}">${name}</b>`;
        return label;
    }
    // Polygon altitude
    function getAltitude(country: Country) {
        if (!highContrast || country.properties.TYPE === "Territory")
            return 0.01;
        const prox = country.proximity;
        let proxFraction = prox / 2000000;
        proxFraction = Math.min(Math.max(proxFraction, 0.01), 0.95);
        let alt = (1 - proxFraction) / 10;
        return alt;
    }
    // Clicking the zoom buttons on mobile
    function zoom(z: number) {
        if (!globeRef.current)
            return;
        const controls: any = globeRef.current.controls();
        controls.autoRotate = false;
        const coords = globeRef.current.pointOfView();
        const { altitude } = globeRef.current.pointOfView();
        coords["altitude"] = Math.max(altitude + z, 0.05);
        globeRef.current.pointOfView(coords, 250);
    }
    // Called when the globe position changes
    function globeOnZoom() {
        overrideGlobeZooming();
    }
    // Override the zoomSpeed mutation in globe.gl by calling this in the globe's
    // onZoom callback.
    //
    // By the time this callback is called, an onchange event handler on
    // `controls` defined in globe.gl's `globe.js` source file will have changed
    // the zoomSpeed based on altitude. We will counteract that to get back the
    // nice zooming implemented in the three.js library (`OrbitControls.js`).
    function overrideGlobeZooming() {
        const controls: any = globeRef.current?.controls();
        if (controls != null)
            controls.zoomSpeed = ZOOM_SPEED;
    }
    const btnFill = nightMode ? "bg-[#582679]" : "bg-[#F3BC63]";
    const btnBorder = nightMode ? "border-[#350a46]" : "border-[#FF8E57]";
    const btnText = nightMode ? "text-white font-bold" : "";
    return (<div ref={outerRef} className="globe-container">
      {!ready && !failed && <p className="globe-status" role="status">Loading interactive globe…</p>}
      {failed && <div className="globe-loading" role="alert"><p>The globe is unavailable. You can still use the distance list.</p><button onClick={() => window.location.reload()}>Reload and retry</button></div>}
      <div ref={containerRef} className="globe mx-auto cursor-grab text-center select-none" style={{ ...extraStyle, display: failed ? "none" : "block" }}>
        <ReactGlobe className="select-none decoration-transparent cursor-grab " style={{ "-webkit-tap-highlight-color": "transparent" }} ref={globeRef} onGlobeReady={() => setReady(true)} globeImageUrl={globeImg(nightMode)} width={size} height={size} backgroundColor="#00000000" polygonsData={places}
    // @ts-ignore
    polygonCapColor={polygonColour}
    // @ts-ignore
    polygonLabel={getLabel}
    // @ts-ignore
    polygonAltitude={getAltitude} polygonSideColor="blue" onGlobeClick={(d) => turnGlobe(d, globeRef)} onPolygonClick={(p, e, c) => turnGlobe(c, globeRef)} polygonStrokeColor="#00000000" atmosphereColor={nightMode ? "rgba(63, 201, 255)" : "lightskyblue"} onZoom={globeOnZoom}/>
      </div>
      {!failed && (<div className="globe-zoom">
          <button className={`border-[1px] rounded-md select-none ${btnText} ${btnFill} px-4 ${btnBorder}`} aria-label="Zoom out" onClick={() => zoom(0.2)}>
            -
          </button>
          <button className={`border-[1px] rounded-md select-none ${btnText} ${btnFill} px-4 ${btnBorder}`} aria-label="Zoom in" onClick={() => zoom(-0.2)}>
            +
          </button>
        </div>)}
    </div>);
}
