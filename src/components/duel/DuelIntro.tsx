import { Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DuelChallenge } from "@/lib/duel/duelLink";
import { DUEL_LENGTH } from "@/lib/duel/duelQuiz";

interface Props {
	challenge: DuelChallenge | null;
	name: string;
	onName: (name: string) => void;
	onStart: () => void;
}

/** Abertura: quem desafiou e quanto fez (vindo do link), ou o convite para criar um desafio. */
export function DuelIntro({ challenge, name, onName, onStart }: Props) {
	const rival =
		challenge?.score !== null && challenge?.score !== undefined
			? challenge
			: null;
	return (
		<Card>
			<CardContent className="space-y-5 p-6">
				<Swords className="h-10 w-10 text-violet-500" aria-hidden="true" />
				<h2 className="text-2xl font-bold">
					{rival
						? `${rival.name ?? "Alguém"} fez ${rival.score}/${DUEL_LENGTH}. Consegue bater?`
						: "Desafie um amigo"}
				</h2>
				<p className="text-muted-foreground">
					{DUEL_LENGTH} palavras em inglês, quatro traduções cada. No fim você
					manda o link e a outra pessoa responde exatamente as mesmas perguntas.
					Sem conta e sem servidor.
				</p>
				<div className="space-y-2">
					<Label htmlFor="duel-name">Seu nome no placar (opcional)</Label>
					<Input
						id="duel-name"
						value={name}
						maxLength={20}
						onChange={(e) => onName(e.target.value)}
						placeholder="Ex.: Ana"
					/>
				</div>
				<Button size="lg" onClick={onStart}>
					Começar
				</Button>
			</CardContent>
		</Card>
	);
}
