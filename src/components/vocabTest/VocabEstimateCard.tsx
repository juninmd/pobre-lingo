import { Gauge } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { loadVocabEstimate } from "@/lib/vocabTest/store";

/** Atalho para o teste de vocabulário dentro da tela de vocabulário. */
export function VocabEstimateCard() {
	const saved = loadVocabEstimate();
	return (
		<Card className="glass-card border-primary/30 bg-gradient-to-br from-primary/10 to-transparent">
			<CardContent className="flex flex-wrap items-center gap-3 p-4">
				<span className="grid h-10 w-10 place-items-center rounded-full bg-primary/15 text-primary">
					<Gauge className="h-5 w-5" aria-hidden="true" />
				</span>
				<div className="min-w-0 flex-1">
					<p className="text-sm font-bold">
						{saved
							? `~${saved.estimate.toLocaleString("pt-BR")} palavras reconhecidas`
							: "Quantas palavras você já reconhece?"}
					</p>
					<p className="text-xs text-muted-foreground">
						{saved
							? `Estimativa de ${new Date(saved.date).toLocaleDateString("pt-BR")} · entre ${saved.low.toLocaleString("pt-BR")} e ${saved.high.toLocaleString("pt-BR")}`
							: "Teste de 4 minutos por faixas de frequência (1k a 5k)."}
					</p>
				</div>
				<Button size="sm" asChild>
					<Link to="/word-test">{saved ? "Refazer" : "Fazer o teste"}</Link>
				</Button>
			</CardContent>
		</Card>
	);
}
