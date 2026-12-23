import { useCallback, useEffect, useState } from "react";
import { useGamification } from "@/contexts/GamificationContext";
import { localDay } from "@/lib/localDay";
import {
	type BuyResult,
	checkPurchase,
	readLastShieldUse,
	readShields,
	SHIELD_PRICE,
	writeShields,
} from "@/lib/streakShield";

/** Protetores guardados, compra com PobreCoins e o aviso de "hoje um protetor te salvou". */
export function useStreakShield() {
	const { gems, setGems } = useGamification();
	const [shields, setShields] = useState(readShields);
	const [lastUse, setLastUse] = useState(readLastShieldUse);

	// A volta ao estudo pode gastar protetores em outra tela: relê ao voltar para a aba.
	useEffect(() => {
		const sync = () => {
			setShields(readShields());
			setLastUse(readLastShieldUse());
		};
		document.addEventListener("visibilitychange", sync);
		window.addEventListener("storage", sync);
		return () => {
			document.removeEventListener("visibilitychange", sync);
			window.removeEventListener("storage", sync);
		};
	}, []);

	const buy = useCallback((): BuyResult => {
		const result = checkPurchase(gems, readShields());
		if (result.ok) {
			setGems((prev) => Math.max(0, prev - SHIELD_PRICE));
			writeShields(result.shields);
			setShields(result.shields);
		}
		return result;
	}, [gems, setGems]);

	const savedToday = lastUse?.day === localDay() ? lastUse : null;

	return { shields, gems, buy, savedToday };
}
