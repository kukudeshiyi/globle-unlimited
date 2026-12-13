import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import ReactGlobe, { GlobeMethods } from "react-globe.gl";
import type { Capital } from "../lib/capital";
import { ThemeContext } from "../context/ThemeContext";
import { capitalArcColor, capitalColor } from "../util/capitalColour";
import { globeImg, turnGlobe } from "../util/globe";

export default function CapitalsGlobe({ guesses, answer, globeRef, onAvailability }: {
    guesses: Capital[];
    answer: Capital;
    globeRef: React.MutableRefObject<GlobeMethods>;
    onAvailability: (ready: boolean) => void;
}) {
    const { theme } = useContext(ThemeContext);
    const outer = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState(0);
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);
    useLayoutEffect(() => {
        const element = outer.current;
        if (!element) return;
        const measure = () => setSize(Math.max(1, Math.floor(element.getBoundingClientRect().width)));
        measure();
        const resize = new ResizeObserver(measure);
        resize.observe(element);
        return () => resize.disconnect();
    }, []);
    useEffect(() => {
        if (ready) return;
        const timer = setTimeout(() => setFailed(true), 20000);
        return () => clearTimeout(timer);
    }, [ready]);
    useEffect(() => {
        const canvas = outer.current?.querySelector("canvas");
        const loseContext = () => setFailed(true);
        canvas?.addEventListener("webglcontextlost", loseContext);
        return () => canvas?.removeEventListener("webglcontextlost", loseContext);
    }, [size, ready]);
    useEffect(() => {
        onAvailability(ready && !failed);
        return () => onAvailability(false);
    }, [ready, failed, onAvailability]);
    const extraStyle = { width: `${size}px`, height: `${size}px`, clipPath: "circle(50% at 50% 50%)" };
    useEffect(() => {
        if (!globeRef.current) return;
        const controls: any = globeRef.current.controls();
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1;
        globeRef.current.pointOfView({ lat: 0, lng: 0, altitude: 1.5 });
    }, [globeRef, ready]);
    const containerRef = useRef<HTMLDivElement>(null!);
    useEffect(() => {
        if (!globeRef.current) return;
        const controls: any = globeRef.current.controls();
        const node = containerRef.current;
        const stop = () => { controls.autoRotate = false; };
        node?.addEventListener("mouseup", stop);
        node?.addEventListener("touchend", stop);
        return () => { node?.removeEventListener("mouseup", stop); node?.removeEventListener("touchend", stop); };
    }, [globeRef, ready]);
    const lastGuess = guesses[guesses.length - 1];
    useEffect(() => {
        if (ready && lastGuess) {
            turnGlobe({ lat: lastGuess.lat, lng: lastGuess.lng, altitude: 1.5 }, globeRef, "zoom");
        }
    }, [ready, lastGuess, globeRef]);

    const { points, arcs } = useMemo(() => ({
        points: guesses.map(city => ({ ...city, color: capitalColor(city, answer) })),
        arcs: guesses.slice(1).map((end, index) => {
            const start = guesses[index];
            return {
                startLat: start.lat, startLng: start.lng, endLat: end.lat, endLng: end.lng,
                color: capitalArcColor(start, end, answer),
            };
        }),
    }), [guesses, answer]);

    function globeOnZoom() {
        const controls: any = globeRef.current?.controls();
        if (controls != null) controls.zoomSpeed = 1;
    }

    function zoom(delta: number) {
        const globe = globeRef.current;
        if (!ready || !globe) return;
        const controls: any = globe.controls();
        controls.autoRotate = false;
        const point = globe.pointOfView();
        globe.pointOfView({ ...point, altitude: Math.max(0.05, point.altitude + delta) }, 250);
    }

    const btnFill = theme.nightMode ? "bg-[#582679]" : "bg-[#F3BC63]";
    const btnBorder = theme.nightMode ? "border-[#350a46]" : "border-[#FF8E57]";
    const btnText = theme.nightMode ? "text-white font-bold" : "";

    return <div className="globe-container" ref={outer}>
        {!ready && !failed && <p className="globe-status" role="status">Loading interactive globe…</p>}
        {failed ? <div className="globe-loading" role="alert">
            <p>The globe is unavailable. You can still use the distance list.</p>
            <button onClick={() => window.location.reload()}>Reload and retry</button>
        </div> : <>
            <div ref={containerRef} className="globe mx-auto cursor-grab text-center select-none" style={{ ...extraStyle, display: failed ? "none" : "block" }}>
                {size > 0 && <>
                    {/* @ts-ignore ReactGlobe forwards these DOM props at runtime. */}
                    <ReactGlobe className="select-none decoration-transparent cursor-grab " style={{ "-webkit-tap-highlight-color": "transparent" }} ref={globeRef} width={size} height={size} backgroundColor="#00000000"
                    globeImageUrl={globeImg(theme.nightMode)} onGlobeReady={() => setReady(true)}
                    onGlobeClick={coords => turnGlobe(coords, globeRef)}
                    atmosphereColor={theme.nightMode ? "rgba(63, 201, 255)" : "lightskyblue"} onZoom={globeOnZoom}
                    pointsData={points} pointLat="lat" pointLng="lng" pointColor="color" pointRadius={0.65}
                    pointAltitude={0.02} pointLabel="city_ascii" arcsData={arcs} arcColor="color"
                    arcStroke={1.15} arcAltitude={0} arcsTransitionDuration={0}/>
                </>}
            </div>
            <div className="globe-zoom">
                <button className={`border-[1px] rounded-md select-none ${btnText} ${btnFill} px-4 ${btnBorder}`} aria-label="Zoom out" disabled={!ready} onClick={() => zoom(0.2)}>-</button>
                <button className={`border-[1px] rounded-md select-none ${btnText} ${btnFill} px-4 ${btnBorder}`} aria-label="Zoom in" disabled={!ready} onClick={() => zoom(-0.2)}>+</button>
            </div>
        </>}
    </div>;
}
