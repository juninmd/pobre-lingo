import {
	BookA,
	BookMarked,
	BookOpen,
	BookOpenCheck,
	Bot,
	Brain,
	CheckSquare,
	Crown,
	FileText,
	Gamepad2,
	Gauge,
	GraduationCap,
	Headphones,
	Library,
	LibraryBig,
	ListChecks,
	type LucideIcon,
	Map as MapIcon,
	MessageCircleHeart,
	MessagesSquare,
	Newspaper,
	SearchX,
	Settings,
	TrendingUp,
	Trophy,
} from "lucide-react";
export interface NavigationItem {
	href: string;
	label: string;
	icon: LucideIcon;
	badge?: string;
}
export interface NavigationGroup {
	title: string;
	items: NavigationItem[];
}
export const navGroups: NavigationGroup[] = [
	{
		title: "Principal",
		items: [
			{ href: "/learn", label: "Minha Jornada", icon: MapIcon },
			{ href: "/course", label: "Curso guiado", icon: GraduationCap },
			{ href: "/review", label: "Revisar", icon: Brain, badge: "SRS" },
			{ href: "/arcade", label: "Arcade", icon: Gamepad2, badge: "Fun" },
		],
	},
	{
		title: "Habilidades",
		items: [
			{ href: "/reading", label: "Leitura e escuta", icon: BookOpen },
			{ href: "/articles", label: "Artigos", icon: Newspaper },
			{ href: "/vocabulary", label: "Vocabulário", icon: BookA },
			{ href: "/word-test", label: "Teste de vocabulário", icon: Gauge },
			{ href: "/writing", label: "Escrita e ditado", icon: FileText },
			{ href: "/fluency", label: "Fluência", icon: TrendingUp },
			{ href: "/pronunciation", label: "Pronúncia", icon: Headphones },
			{ href: "/tracks", label: "Trilhas por objetivo", icon: MapIcon },
			{ href: "/stories", label: "Histórias interativas", icon: BookOpenCheck },
			{ href: "/tutor", label: "Tutor de conversa", icon: Bot },
			{
				href: "/coach",
				label: "Aula de conversa",
				icon: MessagesSquare,
			},
			{
				href: "/buddy",
				label: "Conversa com a Mika",
				icon: MessageCircleHeart,
			},
			{ href: "/checkpoints", label: "Checkpoints", icon: CheckSquare },
			{ href: "/library", label: "Leitor livre", icon: LibraryBig },
			{
				href: "/listening-lab",
				label: "Laboratório de escuta",
				icon: Headphones,
			},
			{ href: "/progress", label: "Meu progresso", icon: TrendingUp },
		],
	},
	{
		title: "Referência",
		items: [
			{ href: "/rules", label: "Regras", icon: BookOpen },
			{ href: "/dictionary", label: "Dicionário", icon: BookA },
			{ href: "/content", label: "Prateleira", icon: Library },
			{ href: "/notebook", label: "Caderninho", icon: BookMarked },
		],
	},
	{
		title: "Exercícios",
		items: [
			{
				href: "/exercises/sentence-ordering",
				label: "Ordenar Frases",
				icon: ListChecks,
			},
			{
				href: "/exercises/sentence-identification",
				label: "Identificar Frases",
				icon: CheckSquare,
			},
			{
				href: "/exercises/find-incorrect-words",
				label: "Encontrar Erros",
				icon: SearchX,
			},
			{
				href: "/exercises/news-comprehension",
				label: "Interpretação",
				icon: FileText,
			},
		],
	},
	{
		title: "Status",
		items: [
			{ href: "/proficiency", label: "Teste de Nível", icon: GraduationCap },
			{ href: "/league", label: "Liga semanal", icon: Crown },
			{ href: "/achievements", label: "Conquistas", icon: Trophy },
			{ href: "/settings", label: "Configurações", icon: Settings },
		],
	},
];

// Flatten para busca
export const allNavItems = navGroups.flatMap((group) => group.items);
