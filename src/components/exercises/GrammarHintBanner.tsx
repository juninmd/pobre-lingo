import { Alert } from "@juninmd/sonido";
import { BookOpen } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";
import { findRuleCategory, grammarCategories } from "@/lib/grammarRules";

interface GrammarHintBannerProps {
	ruleIds: string[];
	onDismiss?: () => void;
}

export function GrammarHintBanner({
	ruleIds,
	onDismiss,
}: GrammarHintBannerProps) {
	if (!ruleIds || ruleIds.length === 0) return null;

	const links = ruleIds.flatMap((ruleId) => {
		const categoryId = findRuleCategory(ruleId);
		if (!categoryId) return [];
		const category = grammarCategories.find((c) => c.id === categoryId);
		const rule = category?.rules.find((r) => r.id === ruleId);
		if (!rule) return [];
		return [{ ruleId, categoryId, label: rule.title_pt }];
	});

	if (links.length === 0) return null;

	return (
		<Alert
			tone="warning"
			title="Dica gramatical"
			icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
			onDismiss={onDismiss}
		>
			{links.map((l, i) => (
				<React.Fragment key={l.ruleId}>
					{i > 0 && ", "}
					<Link
						to={`/rules/${l.categoryId}/${l.ruleId}`}
						className="font-medium text-foreground underline underline-offset-2"
					>
						{l.label}
					</Link>
				</React.Fragment>
			))}
		</Alert>
	);
}
