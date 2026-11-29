import { useCallback, useEffect, useState } from "react";
import { validateStoredValue } from "../util/storage";
const cache = new Map<string, unknown>();
const listeners = new Map<string, Set<() => void>>();
let unavailable = false;
function warn() {
    unavailable = true;
    window.dispatchEvent(new Event("globle-storage-warning"));
}
function read<T>(key: string, fallback: T): T {
    if (cache.has(key))
        return cache.get(key) as T;
    let value = fallback;
    try {
        const raw = localStorage.getItem(key);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (validateStoredValue(key, parsed))
                value = parsed;
            else
                unavailable = true;
        }
    }
    catch {
        unavailable = true;
    }
    cache.set(key, value);
    return value;
}
export function useLocalStorage<T>(key: string, fallback: T): [
    T,
    React.Dispatch<React.SetStateAction<T>>
] {
    const [value, setValue] = useState<T>(() => read(key, fallback));
    useEffect(() => {
        const update = () => setValue(cache.get(key) as T);
        if (!listeners.has(key))
            listeners.set(key, new Set());
        listeners.get(key)!.add(update);
        update();
        return () => { listeners.get(key)?.delete(update); };
    }, [key]);
    const update = useCallback((next: React.SetStateAction<T>) => {
        const previous = cache.get(key) as T;
        const value = typeof next === "function" ? (next as (v: T) => T)(previous) : next;
        cache.set(key, value);
        try {
            localStorage.setItem(key, JSON.stringify(value));
        }
        catch {
            warn();
        }
        listeners.get(key)?.forEach(fn => fn());
    }, [key]);
    return [value, update];
}
export function useStorageWarning() {
    const [failed, setFailed] = useState(unavailable);
    useEffect(() => {
        const update = () => setFailed(unavailable);
        window.addEventListener("globle-storage-warning", update);
        update();
        return () => window.removeEventListener("globle-storage-warning", update);
    }, []);
    return failed;
}
