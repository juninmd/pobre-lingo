import { useCallback, useEffect, useRef, useState } from "react";
import {
	getLocalStorageItem,
	type StorageGuard,
	setLocalStorageItem,
} from "@/lib/localStorage";

export function usePersistentState<T>(
	key: string,
	initial: T,
	isValid?: StorageGuard<T>,
) {
	const [value, setValue] = useState<T>(() =>
		getLocalStorageItem<T>(key, initial, isValid),
	);

	const latest = useRef({ initial, isValid });
	latest.current = { initial, isValid };

	// Another tab wrote this key: adopt it so our next write builds on it.
	useEffect(() => {
		const read = () => {
			const { initial: fallback, isValid: guard } = latest.current;
			return getLocalStorageItem<T>(key, fallback, guard);
		};
		const onStorage = (event: StorageEvent) => {
			if (event.key !== null && event.key !== key) return;
			setValue(read());
		};
		window.addEventListener("storage", onStorage);
		// A write between the first render and this line fired no event here.
		setValue((prev) => {
			const stored = read();
			return JSON.stringify(stored) === JSON.stringify(prev) ? prev : stored;
		});
		return () => window.removeEventListener("storage", onStorage);
	}, [key]);

	const update = useCallback(
		(next: T | ((prev: T) => T)) => {
			setValue((prev) => {
				const resolved =
					typeof next === "function" ? (next as (p: T) => T)(prev) : next;
				setLocalStorageItem(key, resolved);
				return resolved;
			});
		},
		[key],
	);

	return [value, update] as const;
}
