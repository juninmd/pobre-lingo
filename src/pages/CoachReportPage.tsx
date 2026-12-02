import { ClipboardCheck } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { CoachReportView } from "@/components/coach/CoachReportView";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getSession } from "@/lib/coach/sessionStore";

export default function CoachReportPage() {
	const { sessionId } = useParams();
	const session = sessionId ? getSession(sessionId) : null;

	return (
		<PageContainer className="max-w-4xl mx-auto space-y-5">
			<SEO
				title="Relatório da aula"
				description="Notas, correções, vocabulário novo e próximos passos da sua aula de conversa."
			/>
			<PageHeader
				title="Relatório da aula"
				description="O que você fez bem, o que corrigir e o que treinar agora."
				icon={ClipboardCheck}
				backLink="/coach"
				backLabel="Voltar para as aulas"
			/>
			{session ? (
				<CoachReportView session={session} />
			) : (
				<Card>
					<CardContent className="p-6 space-y-3">
						<p className="font-semibold">Esta aula não está neste aparelho.</p>
						<p className="text-sm text-muted-foreground">
							O histórico fica no navegador onde a aula aconteceu. Comece uma
							nova conversa para gerar um relatório.
						</p>
						<Button asChild>
							<Link to="/coach">Ir para as aulas</Link>
						</Button>
					</CardContent>
				</Card>
			)}
		</PageContainer>
	);
}
