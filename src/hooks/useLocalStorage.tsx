import { useCallback, useEffect, useRef, useState } from "react";
import { validateStoredValue } from "../util/storage";
const cache = new Map<string, unknown>();
const listeners = new Map<string, Set<() => void>>();
const unsavedKeys = new Set<string>();
let unavailable = false;
export function warnStorageUnavailable() {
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
function readSyncedValue<T>(key: string, fallback: T, previous: T): T {
    try {
        const raw = localStorage.getItem(key);
        if (raw === null) return fallback;
        const parsed = JSON.parse(raw);
        return validateStoredValue(key, parsed) ? parsed as T : previous;
    } catch {
        warnStorageUnavailable();
        return previous;
    }
}
export function useLocalStorage<T>(key: string, fallback: T, syncAcrossTabs = false): [
    T,
    React.Dispatch<React.SetStateAction<T>>
] {
    const [value, setValue] = useState<T>(() => read(key, fallback));
    const fallbackRef = useRef(fallback);
    fallbackRef.current = fallback;
    useEffect(() => {
        const update = () => setValue(cache.get(key) as T);
        if (!listeners.has(key))
            listeners.set(key, new Set());
        listeners.get(key)!.add(update);
        update();
        return () => { listeners.get(key)?.delete(update); };
    }, [key]);
    useEffect(() => {
        if (!syncAcrossTabs) return;
        const sync = (event: StorageEvent) => {
            if (event.storageArea !== window.localStorage || (event.key !== key && event.key !== null)) return;
            cache.set(key, readSyncedValue(key, fallbackRef.current, cache.get(key) as T));
            unsavedKeys.delete(key);
            listeners.get(key)?.forEach(fn => fn());
        };
        window.addEventListener("storage", sync);
        return () => window.removeEventListener("storage", sync);
    }, [key, syncAcrossTabs]);
    const update = useCallback((next: React.SetStateAction<T>) => {
        let previous = cache.get(key) as T;
        // An update in another tab may have reached storage before its event arrived here.
        if (syncAcrossTabs && !unsavedKeys.has(key)) {
            previous = readSyncedValue(key, fallbackRef.current, previous);
        }
        const value = typeof next === "function" ? (next as (v: T) => T)(previous) : next;
        cache.set(key, value);
        try {
            localStorage.setItem(key, JSON.stringify(value));
            if (syncAcrossTabs) unsavedKeys.delete(key);
        }
        catch {
            if (syncAcrossTabs) unsavedKeys.add(key);
            warnStorageUnavailable();
        }
        listeners.get(key)?.forEach(fn => fn());
    }, [key, syncAcrossTabs]);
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
