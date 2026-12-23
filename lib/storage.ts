'use client';

import { useCallback, useSyncExternalStore } from "react";

type StorageKind = "local" | "session";

// 같은 탭 안에서 값이 바뀐 것을 알리기 위한 이벤트 ("storage" 이벤트는 다른 탭에서만 발생)
const CHANGE_EVENT = "app-storage-change";

function getStorage(kind: StorageKind) {
    return kind === "local" ? window.localStorage : window.sessionStorage;
}

function subscribe(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(CHANGE_EVENT, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(CHANGE_EVENT, callback);
    };
}

/**
 * localStorage / sessionStorage 값을 읽고 쓰는 훅.
 * 서버 렌더링과 hydration 중에는 undefined(아직 모름), 그 뒤에는 저장된 값 또는 null.
 */
export function useStorageItem(kind: StorageKind, key: string) {
    const value = useSyncExternalStore<string | null | undefined>(
        subscribe,
        () => getStorage(kind).getItem(key),
        () => undefined
    );

    const setValue = useCallback(
        (next: string | null) => {
            const storage = getStorage(kind);
            if (next === null) {
                storage.removeItem(key);
            } else {
                storage.setItem(key, next);
            }
            window.dispatchEvent(new Event(CHANGE_EVENT));
        },
        [kind, key]
    );

    return [value, setValue] as const;
}

export const LANGS = ["ko", "en", "ja", "zh"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

function isLang(value: unknown): value is Lang {
    return LANGS.includes(value as Lang);
}

/** 저장된 언어 (잘못된 값이거나 없으면 기본 언어) */
export function useLang() {
    const [stored, setStored] = useStorageItem("local", "lang");
    const lang: Lang = isLang(stored) ? stored : DEFAULT_LANG;
    const setLang = useCallback((next: Lang) => setStored(next), [setStored]);
    return [lang, setLang] as const;
}
