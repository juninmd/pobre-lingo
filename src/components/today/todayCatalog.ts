import {
	BookOpenCheck,
	Bot,
	Brain,
	Disc3,
	Gauge,
	Headphones,
	Library,
	type LucideIcon,
	MessageCircleHeart,
	Target,
} from "lucide-react";
import { loadSessions } from "@/lib/coach/sessionStore";
import { loadCache, shelfFromCache } from "@/lib/contentPacks/store";
import { STORIES } from "@/lib/stories";
import { discoveredFor } from "@/lib/stories/discovered";
import { endingsOf } from "@/lib/stories/engine";
import { loadVocabEstimate } from "@/lib/vocabTest/store";
import { loadSave } from "@/lib/wordWheel/logic";

export interface TodayItem {
	href: string;
	title: string;
	detail: string;
	icon: LucideIcon;
	tone: string;
}

/**
 * Cartão da revisão, só quando há o que fazer: cartas vencidas primeiro; sem
 * elas, o treino das palavras que mais escapam. "Volte amanhã" não é tarefa.
 */
export function reviewItem(due: number, hard = 0): TodayItem | null {
	if (due <= 0 && hard > 0) {
		return {
			href: "/review",
			title: `Treinar ${hard} ${hard === 1 ? "palavra difícil" : "palavras difíceis"}`,
			detail: "As que você mais erra · 2 min",
			icon: Target,
			tone: "bg-coral text-white dark:text-ink",
		};
	}
	if (due <= 0) return null;
	return {
		href: "/review",
		title: `Revisar ${due} ${due === 1 ? "carta" : "cartas"}`,
		detail: "Repetição espaçada · poucos minutos",
		icon: Brain,
		tone: "bg-brand-violet text-ink",
	};
}

/** Tudo o que pode aparecer na aba Hoje, com o estado atual de cada tela. */
export function todayCatalog(day: number): TodayItem[] {
	const [lastCoach] = loadSessions();
	const vocab = loadVocabEstimate();
	const shelf = shelfFromCache(loadCache());
	const tip = shelf.items[day % Math.max(1, shelf.items.length)];
	const endings = STORIES.reduce((n, s) => n + endingsOf(s).length, 0);
	const found = STORIES.reduce((n, s) => n + discoveredFor(s.id).length, 0);
	const wheelLevel = loadSave().level + 1;

	return [
		{
			href: "/coach",
			title: "Aula de conversa",
			detail: lastCoach
				? `Última nota: ${lastCoach.report.overall}/100`
				: "6 min · funciona sem IA",
			icon: Headphones,
			tone: "bg-primary text-primary-foreground",
		},
		{
			href: "/stories",
			title: "História interativa",
			detail: `${found}/${endings} finais descobertos`,
			icon: BookOpenCheck,
			tone: "bg-brand-aqua text-ink",
		},
		{
			href: "/games/word-wheel",
			title: `Roda de Palavras · nível ${wheelLevel}`,
			detail: "Arraste pelas letras · 3 min",
			icon: Disc3,
			tone: "bg-gold text-gold-foreground",
		},
		{
			href: "/content",
			title: "Prateleira",
			detail: tip ? `Dica: ${tip.title}` : "Uma dica curta para ler",
			icon: Library,
			tone: "bg-brand-violet text-ink",
		},
		{
			href: "/buddy",
			title: "Conversa com a Mika",
			detail: "4 turnos com correção ao vivo",
			icon: MessageCircleHeart,
			tone: "bg-brand-aqua text-ink",
		},
		{
			href: "/word-test",
			title: "Teste de vocabulário",
			detail: vocab
				? `Último: ~${vocab.estimate.toLocaleString("pt-BR")} palavras`
				: "4 min para medir seu vocabulário",
			icon: Gauge,
			tone: "bg-gold text-gold-foreground",
		},
		{
			href: "/tutor",
			title: "Tutor de conversa",
			detail: "IA no seu aparelho, sem conta",
			icon: Bot,
			tone: "bg-coral text-white dark:text-ink",
		},
	];
}
