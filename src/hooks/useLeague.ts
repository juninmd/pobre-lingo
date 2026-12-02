import { useCallback, useEffect, useMemo, useState } from "react";
import { divisionById } from "@/lib/league/divisions";
import { buildStandings, type StandingsSnapshot } from "@/lib/league/standings";
import {
	finalizeLeagueState,
	type LeagueState,
	openLeagueState,
	saveLeagueState,
} from "@/lib/league/state";
import {
	formatTimeLeft,
	timeLeft,
	weekProgress,
	weekWindow,
} from "@/lib/league/week";
import { subscribeLeagueXp, weeklyXpAt } from "@/lib/league/xpLedger";

type LeagueSnapshot = {
	state: LeagueState;
	standings: StandingsSnapshot;
	weeklyXp: number;
	progress: number;
	countdown: string;
	weekLabelKey: string;
};

export type UseLeagueResult = LeagueSnapshot & {
	division: ReturnType<typeof divisionById>;
	refresh: () => void;
};

function snapshotFor(
	state: LeagueState,
	now: Date,
): Omit<LeagueSnapshot, "countdown" | "weekLabelKey"> {
	const window = weekWindow(now);
	const weeklyXp = weeklyXpAt(state.weekKey);
	const standings = buildStandings({
		weekKey: state.weekKey,
		divisionId: state.divisionId,
		referenceXp: state.history[0]?.xp ?? 0,
		userXp: weeklyXp,
		progress: weekProgress(now, window),
	});
	return {
		state,
		standings,
		weeklyXp,
		progress: weekProgress(now, window),
	};
}

/** Estado da liga da semana: XP do aluno, rivais simulados e o relógio do reset. */
export function useLeague(): UseLeagueResult {
	const [now, setNow] = useState(() => new Date());
	const [state, setState] = useState<LeagueState>(() => openLeagueState());

	const refresh = useCallback(() => setNow(new Date()), []);

	useEffect(() => {
		const unsubscribe = subscribeLeagueXp(refresh);
		const timer = setInterval(refresh, 60_000);
		const onVisible = () => {
			if (document.visibilityState === "visible") refresh();
		};
		document.addEventListener("visibilitychange", onVisible);
		return () => {
			unsubscribe();
			clearInterval(timer);
			document.removeEventListener("visibilitychange", onVisible);
		};
	}, [refresh]);

	useEffect(() => {
		const window = weekWindow(now);
		if (state.weekKey >= window.key) return;
		const next = finalizeLeagueState(state, now);
		saveLeagueState(next);
		setState(next);
	}, [now, state]);

	const snapshot = useMemo(() => snapshotFor(state, now), [state, now]);
	const window = weekWindow(now);

	return {
		...snapshot,
		countdown: formatTimeLeft(timeLeft(now, window)),
		weekLabelKey: window.key,
		division: divisionById(snapshot.state.divisionId),
		refresh,
	};
}
