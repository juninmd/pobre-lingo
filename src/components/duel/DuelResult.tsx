import { Copy, RefreshCw, Share2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/useToast";
import { type DuelOutcome, shareMessage } from "@/lib/duel/duelLink";
import { DUEL_LENGTH } from "@/lib/duel/duelQuiz";

const HEADLINE: Record<DuelOutcome, string> = {
	win: "Você venceu o desafio!",
	lose: "Dessa vez não deu.",
	tie: "Empate!",
	solo: "Desafio pronto para mandar",
};

interface Props {
	score: number;
	outcome: DuelOutcome;
	/** XP que este desafio rendeu. */
	xp: number;
	rival: { name: string | null; score: number | null } | null;
	myName: string | null;
	shareUrl: string;
	onNewDuel: () => void;
}

/** Placar final, comparação com quem desafiou e o link para desafiar outra pessoa. */
export function DuelResult({
	score,
	outcome,
	xp,
	rival,
	myName,
	shareUrl,
	onNewDuel,
}: Props) {
	const { toast } = useToast();
	const text = shareMessage(myName, score);
	const share = async () => {
		if (navigator.share) {
			await navigator.share({ text, url: shareUrl }).catch(() => undefined);
			return;
		}
		window.open(
			`https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`,
			"_blank",
			"noopener,noreferrer",
		);
	};
	const copy = () =>
		navigator.clipboard
			?.writeText(`${text} ${shareUrl}`)
			.then(() =>
				toast({
					title: "Link copiado",
					description: "Cole na conversa com seu amigo.",
				}),
			)
			.catch(() =>
				toast({ title: "Não deu para copiar", variant: "destructive" }),
			);
	return (
		<Card>
			<CardContent className="space-y-5 p-6 text-center">
				<Trophy
					className="mx-auto h-10 w-10 text-amber-500"
					aria-hidden="true"
				/>
				<h2 className="text-2xl font-bold">{HEADLINE[outcome]}</h2>
				<p className="text-4xl font-bold tabular-nums">
					{score}/{DUEL_LENGTH}
				</p>
				{xp > 0 && (
					<p className="font-semibold text-amber-600 dark:text-amber-400">
						+{xp} XP
					</p>
				)}
				{rival && rival.score !== null && (
					<p className="text-muted-foreground">
						{rival.name ?? "Quem te desafiou"} fez {rival.score}/{DUEL_LENGTH}.
					</p>
				)}
				<p className="text-sm text-muted-foreground">
					Mande o link: a outra pessoa responde as mesmas 10 perguntas e vê quem
					foi melhor.
				</p>
				<div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
					<Button onClick={share}>
						<Share2 className="mr-2 h-4 w-4" /> Desafiar alguém
					</Button>
					<Button variant="outline" onClick={copy}>
						<Copy className="mr-2 h-4 w-4" /> Copiar link
					</Button>
					<Button variant="ghost" onClick={onNewDuel}>
						<RefreshCw className="mr-2 h-4 w-4" /> Novo desafio
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
