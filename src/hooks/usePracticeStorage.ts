import { useCallback, useEffect, useRef, useState } from "react";
import { newPracticeRound } from "../util/practice";
import type { PracticeSave } from "../util/practice";
import { validateStoredValue } from "../util/storage";
import { warnStorageUnavailable } from "./useLocalStorage";

const databaseName = "globle-practice-storage";
const storeName = "records";
const key = "practiceProgress";
type Change = (save: PracticeSave) => PracticeSave;
let database: Promise<IDBDatabase> | undefined;
const initialSave = (): PracticeSave => ({ round: newPracticeRound(), roundsWon: 0, winningGuesses: 0 });

function openDatabase() {
    return database ??= new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(databaseName, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(storeName);
        request.onsuccess = () => {
            const db = request.result;
            db.onversionchange = () => { db.close(); database = undefined; };
            resolve(db);
        };
        request.onerror = () => reject(request.error);
    });
}

async function transact(update?: Change): Promise<PracticeSave> {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, "readwrite");
        const records = transaction.objectStore(storeName);
        const request = records.get(key);
        let result: PracticeSave;
        request.onsuccess = () => {
            const stored = request.result;
            const valid = validateStoredValue(key, stored);
            if (stored !== undefined && !valid) warnStorageUnavailable();
            const previous = valid ? stored as PracticeSave : initialSave();
            result = update ? update(previous) : previous;
            if (!valid || result !== previous) records.put(result, key);
        };
        transaction.oncomplete = () => resolve(result);
        transaction.onabort = () => reject(transaction.error);
    });
}

export function usePracticeStorage(): [PracticeSave | null, (update: Change) => Promise<PracticeSave>] {
    const [save, setSave] = useState<PracticeSave | null>(null);
    const latest = useRef<PracticeSave>();
    const memoryOnly = useRef(false);
    const pending = useRef<Promise<unknown>>(Promise.resolve());
    const connection = useRef<BroadcastChannel>();
    const mounted = useRef(false);

    const enqueue = useCallback((update?: Change) => {
        const operation = pending.current.then(async () => {
            let next: PracticeSave | undefined;
            if (!memoryOnly.current) {
                try { next = await transact(update); }
                catch { memoryOnly.current = true; warnStorageUnavailable(); }
            }
            if (!next) {
                const previous = latest.current ?? initialSave();
                next = update ? update(previous) : previous;
            }
            latest.current = next;
            if (mounted.current) setSave(next);
            if (update && !memoryOnly.current) connection.current?.postMessage("saved");
            return next;
        });
        pending.current = operation.catch(() => {});
        return operation;
    }, []);

    useEffect(() => {
        mounted.current = true;
        const sync = () => { void enqueue(); };
        try {
            connection.current = new BroadcastChannel(databaseName);
            connection.current.onmessage = sync;
        } catch { /* Refresh when the tab regains focus. */ }
        window.addEventListener("focus", sync);
        sync();
        return () => {
            mounted.current = false;
            connection.current?.close();
            connection.current = undefined;
            window.removeEventListener("focus", sync);
        };
    }, [enqueue]);

    return [save, enqueue];
}
