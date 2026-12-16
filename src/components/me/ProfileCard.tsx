import { PageHeader, StatTile, type StatTileTone } from "@juninmd/sonido";
import { Coins, Flame, Star, Trophy } from "lucide-react";
import { Pobrelingo } from "@/components/mascot/Pobrelingo";
import { Badge } from "@/components/ui/badge";
import {
	ACHIEVEMENTS_LIST,
	useGamification,
} from "@/contexts/GamificationContext";
import { useLearningStreak } from "@/hooks/useLearningStreak";
import { CEFR_LEVELS } from "@/lib/cefr";
import { loadProficiencyResult } from "@/lib/proficiencyStorage";
import { cn } from "@/lib/utils";

/** Topo da aba Eu (`PageHeader` do Sonido): mascote, faixa CEFR e os quatro números que importam. */
export function ProfileCard() {
	const { xp, level, gems, unlockedAchievements } = useGamification();
	const { streak } = useLearningStreak();
	const cefr = loadProficiencyResult()?.level;
	const reached = cefr ? CEFR_LEVELS.indexOf(cefr) : -1;

	const stats: {
		label: string;
		value: number;
		icon: typeof Flame;
		tone: StatTileTone;
		hint?: string;
	}[] = [
		{ label: "Dias seguidos", value: streak, icon: Flame, tone: "warning" },
		{ label: "XP", value: xp, icon: Star, tone: "accent" },
		{ label: "PobreCoins", value: gems, icon: Coins, tone: "warning" },
		{
			label: "Conquistas",
			value: unlockedAchievements.length,
			icon: Trophy,
			tone: "info",
			hint: `de ${ACHIEVEMENTS_LIST.length}`,
		},
	];

	return (
		<PageHeader
			titleAs="h1"
			title="Eu"
			leading={
				<Pobrelingo
					width={72}
					height={72}
					emotion="happy"
					decorative
					animated
				/>
			}
			pills={<Badge tone="accent">Nível {level}</Badge>}
			description={
				cefr
					? `Seu teste de nível sugere conteúdo ${cefr}.`
					: "Faça o teste de nível para ver sua faixa CEFR."
			}
		>
			<ol className="mt-5 flex gap-1.5" aria-label="Faixa CEFR">
				{CEFR_LEVELS.map((l, i) => (
					<li
						key={l}
						className={cn(
							"flex-1 rounded-lg py-1.5 text-center text-[13px] font-semibold",
							i <= reached
								? "bg-aqua text-ink"
								: "bg-muted text-muted-foreground",
						)}
						aria-current={i === reached ? "step" : undefined}
					>
						{l}
					</li>
				))}
			</ol>

			<div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
				{stats.map((s) => (
					<StatTile
						key={s.label}
						label={s.label}
						value={s.value}
						hint={s.hint}
						tone={s.tone}
						icon={<s.icon aria-hidden="true" />}
					/>
				))}
			</div>
		</PageHeader>
	);
}
