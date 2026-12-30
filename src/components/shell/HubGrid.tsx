import { Section } from "@juninmd/sonido";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { HubLink, HubTone } from "./hubData";

const TONE: Record<HubTone, string> = {
	violet: "bg-brand-violet text-ink",
	aqua: "bg-brand-aqua text-ink",
	gold: "bg-gold text-gold-foreground",
	coral: "bg-coral text-white dark:text-ink",
};

interface HubGridProps {
	title: string;
	/** Uma linha de apoio abaixo do título. */
	description?: string;
	links: HubLink[];
	className?: string;
}

/** Seção de portas de um hub (`Section` do Sonido): cada cartão leva a uma tela do app. */
export function HubGrid({
	title,
	description,
	links,
	className,
}: HubGridProps) {
	return (
		<Section
			title={title}
			description={description}
			spacing="none"
			className={className}
		>
			<ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{links.map((link) => (
					<li key={link.href} className="min-w-0">
						<Link
							to={link.href}
							className="sn-card-surface press-tactile group flex h-full items-center gap-3 rounded-2xl p-3 transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							<span
								className={cn(
									"grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-transform duration-150 group-hover:scale-105",
									TONE[link.tone],
								)}
							>
								<link.icon className="h-5 w-5" aria-hidden="true" />
							</span>
							<span className="min-w-0 flex-1">
								<span className="block font-semibold">{link.title}</span>
								<span className="block text-sm text-muted-foreground">
									{link.description}
								</span>
							</span>
							<ArrowUpRight
								className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
								aria-hidden="true"
							/>
						</Link>
					</li>
				))}
			</ul>
		</Section>
	);
}
