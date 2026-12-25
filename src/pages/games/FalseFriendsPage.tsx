import { Languages, Play, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { FalseFriendQuestionCard } from "@/components/falseFriends/FalseFriendQuestionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGamification } from "@/contexts/GamificationContext";
import { useActivityLog } from "@/hooks/useActivityLog";
import { useStudyTimer } from "@/hooks/useStudyLog";
import { fireConfetti } from "@/lib/confetti";
import { falseFriendItems } from "@/lib/falseFriends/items";
import {
	buildRound,
	type FalseFriendQuestion,
	ROUND_SIZE,
	roundVerdict,
	xpForRound,
} from "@/lib/falseFriends/quiz";

type Phase = "intro" | "playing" | "done";

export default function FalseFriendsPage() {
	const { addXp, addStreak } = useGamification();
	const { logActivity } = useActivityLog();
	const [phase, setPhase] = useState<Phase>("intro");
	const [round, setRound] = useState<FalseFriendQuestion[]>([]);
	const [index, setIndex] = useState(0);
	const [picked, setPicked] = useState<string | null>(null);
	const [hits, setHits] = useState(0);
	useStudyTimer("study", phase === "playing");

	const start = () => {
		setRound(buildRound(falseFriendItems));
		setIndex(0);
		setPicked(null);
		setHits(0);
		setPhase("playing");
	};

	const pick = (option: string) => {
		if (picked !== null) return;
		setPicked(option);
		if (option === round[index].item.right) setHits((h) => h + 1);
	};

	const next = () => {
		if (index + 1 < round.length) {
			setIndex(index + 1);
			setPicked(null);
			return;
		}
		const xp = xpForRound(hits);
		if (xp > 0) addXp(xp);
		addStreak();
		logActivity();
		if (hits === round.length) fireConfetti();
		setPhase("done");
	};

	return (
		<PageContainer className="max-w-2xl mx-auto space-y-5">
			<PageHeader
				title="Falsos Amigos"
				description="Palavras que parecem português mas enganam. Escolha a tradução certa."
				icon={Languages}
				iconClassName="text-amber-500"
			/>

			{phase === "intro" && (
				<Card className="glass-card">
					<CardContent className="p-6 space-y-4 text-center">
						<p className="text-muted-foreground">
							{ROUND_SIZE} frases do dia a dia. Em cada uma, uma tradução cai
							num falso amigo, como <strong lang="en">pretend</strong> e{" "}
							<strong lang="en">actually</strong>. Cada acerto vale{" "}
							{xpForRound(1)} XP.
						</p>
						<Button size="lg" onClick={start}>
							<Play className="mr-2 h-4 w-4" aria-hidden /> Começar rodada
						</Button>
					</CardContent>
				</Card>
			)}

			{phase === "playing" && round[index] && (
				<FalseFriendQuestionCard
					question={round[index]}
					index={index}
					total={round.length}
					picked={picked}
					onPick={pick}
					onNext={next}
				/>
			)}

			{phase === "done" && (
				<Card className="glass-card">
					<CardContent className="p-6 space-y-4 text-center">
						<p className="font-display text-4xl font-black text-primary">
							{hits}/{round.length}
						</p>
						<p className="font-semibold">{roundVerdict(hits, round.length)}</p>
						<p className="text-sm text-muted-foreground">
							+{xpForRound(hits)} XP
						</p>
						<div className="flex flex-col sm:flex-row gap-3 justify-center">
							<Button onClick={start}>
								<RefreshCw className="mr-2 h-4 w-4" aria-hidden /> Jogar de novo
							</Button>
							<Button asChild variant="outline">
								<Link to="/arcade">Voltar ao Arcade</Link>
							</Button>
						</div>
					</CardContent>
				</Card>
			)}
		</PageContainer>
	);
}
