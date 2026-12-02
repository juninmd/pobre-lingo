import { Headphones, MessageCircleHeart, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCoachScenario } from "@/lib/coach/scenarios";
import { loadSessions } from "@/lib/coach/sessionStore";

/** Convite curto para a aula de conversa, sem competir com os widgets do dia. */
export function CoachSpotlight() {
	const [last] = loadSessions();
	const scenario = last ? getCoachScenario(last.scenarioId) : null;

	return (
		<Card className="glass-card border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5">
			<CardContent className="p-4 space-y-3">
				<div className="flex items-center gap-2">
					<span className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-primary">
						<Headphones className="h-5 w-5" aria-hidden="true" />
					</span>
					<div>
						<p className="text-sm font-bold leading-tight">Aula de conversa</p>
						<p className="text-xs text-muted-foreground">
							Tutor particular, 5 a 10 min, sem marcar horário
						</p>
					</div>
				</div>
				{last && scenario ? (
					<p className="text-xs text-muted-foreground flex items-center gap-1.5">
						<Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
						Última: {last.report.overall}/100 em {scenario.titlePt}
					</p>
				) : (
					<p className="text-xs text-muted-foreground">
						Funciona sem IA e sem conta. Com IA, o tutor improvisa como um
						professor de verdade.
					</p>
				)}
				<Button asChild className="w-full gap-2" size="sm">
					<Link to="/coach">
						<MessageCircleHeart className="h-4 w-4" aria-hidden="true" />
						{last ? "Fazer outra aula" : "Começar a primeira aula"}
					</Link>
				</Button>
			</CardContent>
		</Card>
	);
}
