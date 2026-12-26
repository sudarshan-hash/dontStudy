/** A set of "yes" flags saved in this browser (localStorage). The server always renders an empty set. */
import { useSyncExternalStore } from "react";

export type Flags = Readonly<Record<string, true>>;
const EMPTY: Flags = {};

/** `first` gives the flags for a browser that has nothing saved under this key yet. */
export function createFlagStore(storageKey: string, first?: () => Flags) {
	let cache: Flags | undefined;
	const listeners = new Set<() => void>();

	function read(): Flags {
		if (cache) return cache;
		try {
			const saved = localStorage.getItem(storageKey);
			const parsed: unknown = saved ? JSON.parse(saved) : (first?.() ?? {});
			cache =
				parsed && typeof parsed === "object" && !Array.isArray(parsed)
					? (parsed as Flags)
					: EMPTY;
		} catch {
			cache = EMPTY;
		}
		return cache;
	}

	function set(key: string, on: boolean) {
		const next: Record<string, true> = { ...read() };
		if (on) next[key] = true;
		else delete next[key];
		cache = next;
		try {
			localStorage.setItem(storageKey, JSON.stringify(next));
		} catch {
			// Storage can be full or blocked. The flags still work until the tab closes.
		}
		for (const listener of listeners) listener();
	}

	function subscribe(listener: () => void) {
		const onStorage = (event: StorageEvent) => {
			if (event.key !== storageKey && event.key !== null) return;
			cache = undefined;
			listener();
		};
		listeners.add(listener);
		window.addEventListener("storage", onStorage);
		return () => {
			listeners.delete(listener);
			window.removeEventListener("storage", onStorage);
		};
	}

	return {
		set,
		toggle: (key: string) => set(key, !read()[key]),
		useFlags: () => useSyncExternalStore(subscribe, read, () => EMPTY),
	};
}
