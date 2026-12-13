import { useCallback, useEffect, useRef, useState } from "react";
import type { CapitalGuesses, CapitalStats } from "../lib/capitals-storage";
import { firstCapitalStats } from "../util/capitalStats";
import { validateStoredValue } from "../util/storage";
import { warnStorageUnavailable } from "./useLocalStorage";

const storeName = "records";
const channelName = "globle-capitals-storage";
const statisticsKey = "capitalStatistics";
let database: Promise<IDBDatabase> | undefined;

type CapitalSave = { progress: CapitalGuesses; stats: CapitalStats };
type Change = (save: CapitalSave) => CapitalSave;

function openDatabase() {
    return database ??= new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(channelName, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(storeName);
        request.onsuccess = () => {
            const db = request.result;
            db.onversionchange = () => {
                db.close();
                database = undefined;
            };
            resolve(db);
        };
        request.onerror = () => reject(request.error);
    });
}

// Import any progress left by an earlier local preview that used localStorage.
function legacyValue(key: string): unknown {
    try {
        let raw = localStorage.getItem(key);
        if (raw === null && key.startsWith("capitalGuesses:")) raw = localStorage.getItem("capitalGuesses");
        if (raw === null) return undefined;
        const parsed = JSON.parse(raw);
        if (key === statisticsKey && parsed?.resetDay && parsed.resetDays === undefined) {
            parsed.resetDays = [parsed.resetDay];
        }
        return parsed;
    } catch {
        return undefined;
    }
}

function savedValue<T>(key: string, stored: unknown, fallback: T): T {
    const value = stored === undefined ? legacyValue(key) : stored;
    if (value === undefined) return fallback;
    if (validateStoredValue(key, value)) return value as T;
    // The old single-day progress key may legitimately belong to another day.
    if (stored !== undefined || key === statisticsKey) warnStorageUnavailable();
    return fallback;
}

async function transact(initial: CapitalSave, update?: Change): Promise<CapitalSave> {
    const db = await openDatabase();
    const progressKey = `capitalGuesses:${initial.progress.day}`;
    return new Promise((resolve, reject) => {
        // Update the winning guess and its win record in the same transaction.
        const transaction = db.transaction(storeName, "readwrite");
        const records = transaction.objectStore(storeName);
        const progress = records.get(progressKey);
        const statistics = records.get(statisticsKey);
        let result = initial;
        statistics.onsuccess = () => {
            const previous = {
                progress: savedValue(progressKey, progress.result, initial.progress),
                stats: savedValue(statisticsKey, statistics.result, initial.stats),
            };
            result = update ? update(previous) : previous;
            if (progress.result === undefined || result.progress !== previous.progress) records.put(result.progress, progressKey);
            if (statistics.result === undefined || result.stats !== previous.stats) records.put(result.stats, statisticsKey);
        };
        transaction.oncomplete = () => resolve(result);
        transaction.onabort = () => reject(transaction.error);
    });
}

export function useCapitalStorage(day: string): [CapitalSave, (update: Change) => void] {
    // Capitals keeps the initially opened puzzle date for the lifetime of the page.
    const { current: initial } = useRef({ progress: { day, ids: [] }, stats: firstCapitalStats } as CapitalSave);
    const [value, setValue] = useState(initial);
    const latest = useRef(initial);
    const memoryOnly = useRef(false);
    const pending = useRef(Promise.resolve());
    const enqueue = useCallback((operation: () => Promise<void>) => {
        pending.current = pending.current.then(operation);
    }, []);
    const channel = useRef<BroadcastChannel>();
    const publish = useCallback((next: CapitalSave) => {
        latest.current = next;
        setValue(next);
    }, []);

    useEffect(() => {
        let mounted = true;
        function sync() {
            enqueue(async () => {
                if (!mounted || memoryOnly.current) return;
                try {
                    const next = await transact(initial);
                    if (mounted) publish(next);
                } catch {
                    if (!mounted) return;
                    memoryOnly.current = true;
                    warnStorageUnavailable();
                }
            });
        }
        if (typeof BroadcastChannel !== "undefined") {
            try {
                const connection = new BroadcastChannel(channelName);
                connection.onmessage = sync;
                channel.current = connection;
            } catch { /* Refresh when the tab regains focus. */ }
        }
        window.addEventListener("focus", sync);
        sync();
        return () => {
            mounted = false;
            channel.current?.close();
            channel.current = undefined;
            window.removeEventListener("focus", sync);
        };
    }, [enqueue, initial, publish]);

    const save = useCallback((update: Change) => {
        // Check at execution time: the preceding operation may have switched to memory.
        enqueue(async () => {
            if (!memoryOnly.current) {
                let saved: CapitalSave | undefined;
                try {
                    saved = await transact(initial, update);
                } catch {
                    memoryOnly.current = true;
                    warnStorageUnavailable();
                }
                if (saved) {
                    publish(saved);
                    channel.current?.postMessage("saved");
                    return;
                }
            }
            publish(update(latest.current));
        });
    }, [enqueue, initial, publish]);
    return [value, save];
}
