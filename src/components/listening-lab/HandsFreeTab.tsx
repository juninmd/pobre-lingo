import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useDailyWords } from "@/hooks/useDailyWords";
import { useHandsFree } from "@/hooks/useHandsFree";
import { useWordKnowledge } from "@/hooks/useWordKnowledge";
import type { HandsFreeWord } from "@/lib/handsFree";

const canSpeak = () =>
	typeof window !== "undefined" && "speechSynthesis" in window;

/** Aba "Mãos livres": as palavras do dia tocam sozinhas, sem tocar na tela. */
export function HandsFreeTab({
	onPlayingChange,
}: {
	onPlayingChange: (playing: boolean) => void;
}) {
	const { level } = useWordKnowledge();
	const words = useDailyWords(level ?? "A2");

	if (!canSpeak()) {
		return (
			<p className="text-sm text-muted-foreground">
				Este navegador não tem voz sintetizada. Tente no Chrome ou no Edge.
			</p>
		);
	}
	if (!words) return <Skeleton className="h-64 w-full" />;
	if (words.length === 0) {
		return (
			<p className="text-sm text-muted-foreground">
				Não há palavras para o seu nível agora.
			</p>
		);
	}
	return (
		<HandsFreePlayer
			words={words}
			level={level ?? "A2"}
			onPlayingChange={onPlayingChange}
		/>
	);
}

function HandsFreePlayer({
	words,
	level,
	onPlayingChange,
}: {
	words: HandsFreeWord[];
	level: string;
	onPlayingChange: (playing: boolean) => void;
}) {
	const player = useHandsFree(words);
	const { current, index, phase, playing, finished } = player;
	const showMeaning = phase === "pt" || phase === "rest";

	useEffect(() => onPlayingChange(playing), [playing, onPlayingChange]);
	useEffect(() => () => onPlayingChange(false), [onPlayingChange]);

	return (
		<Card>
			<CardContent className="space-y-5 pt-6">
				<p className="text-sm text-muted-foreground">
					{words.length} palavras do nível {level} para hoje, uma atrás da
					outra: inglês, uma pausa para você lembrar e o significado. Dá para
					ouvir lavando a louça ou no ônibus.
				</p>
				<div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
					<span>
						Palavra {Math.min(index + 1, words.length)} de {words.length}
					</span>
					<span aria-live="polite">
						{finished ? "Fim da lista" : playing ? "Tocando" : "Pausado"}
					</span>
				</div>
				<Progress
					value={((finished ? words.length : index) / words.length) * 100}
					aria-label="Progresso da lista"
				/>
				<div className="min-h-[7rem] rounded-xl bg-muted/40 p-5 text-center">
					{finished ? (
						<p className="text-lg font-semibold">
							Você ouviu as {words.length} palavras de hoje. Amanhã tem outras.
						</p>
					) : (
						<>
							<p className="text-3xl font-bold" lang="en">
								{current?.word}
							</p>
							<p
								className="mt-2 text-lg text-muted-foreground"
								aria-hidden={!showMeaning}
							>
								{showMeaning ? current?.translation : "…"}
							</p>
						</>
					)}
				</div>
				<div className="flex items-center justify-center gap-3">
					<Button
						variant="outline"
						size="icon"
						aria-label="Palavra anterior"
						disabled={index === 0 || finished}
						onClick={player.previous}
					>
						<SkipBack className="h-4 w-4" aria-hidden="true" />
					</Button>
					<Button size="lg" onClick={player.togglePlay} className="min-w-36">
						{playing ? (
							<Pause className="h-5 w-5" aria-hidden="true" />
						) : (
							<Play className="h-5 w-5" aria-hidden="true" />
						)}
						{playing ? "Pausar" : finished ? "Ouvir de novo" : "Tocar"}
					</Button>
					<Button
						variant="outline"
						size="icon"
						aria-label="Próxima palavra"
						disabled={finished}
						onClick={player.next}
					>
						<SkipForward className="h-4 w-4" aria-hidden="true" />
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
