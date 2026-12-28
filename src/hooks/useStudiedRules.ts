"use client";

import { useCallback } from "react";
import { usePersistentState } from "@/hooks/usePersistentState";
import { isStringArray } from "@/lib/storageGuards";

const STUDIED_RULES_KEY = "pobrelingo_studied_rules";

export function useStudiedRules() {
	const [studiedRuleIds, setStudiedRuleIds] = usePersistentState<string[]>(
		STUDIED_RULES_KEY,
		[],
		isStringArray,
	);

	const markAsStudied = useCallback(
		(ruleId: string) => {
			setStudiedRuleIds((prev) =>
				prev.includes(ruleId) ? prev : [...prev, ruleId],
			);
		},
		[setStudiedRuleIds],
	);

	const unmarkAsStudied = useCallback(
		(ruleId: string) => {
			setStudiedRuleIds((prev) => prev.filter((id) => id !== ruleId));
		},
		[setStudiedRuleIds],
	);

	const isStudied = useCallback(
		(ruleId: string) => {
			return studiedRuleIds.includes(ruleId);
		},
		[studiedRuleIds],
	);

	const toggleStudied = useCallback(
		(ruleId: string) => {
			if (studiedRuleIds.includes(ruleId)) {
				unmarkAsStudied(ruleId);
			} else {
				markAsStudied(ruleId);
			}
		},
		[studiedRuleIds, markAsStudied, unmarkAsStudied],
	);

	const getStudiedCount = useCallback(() => {
		return studiedRuleIds.length;
	}, [studiedRuleIds]);

	return {
		studiedRuleIds,
		markAsStudied,
		unmarkAsStudied,
		isStudied,
		toggleStudied,
		getStudiedCount,
	};
}
