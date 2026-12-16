import { PageHeader, Section } from "@juninmd/sonido";
import { Gamepad2 } from "lucide-react";
import { Link } from "react-router-dom";
import { arcadeGames } from "@/components/arcade/arcadeGames";
import { FeaturedWheel } from "@/components/arcade/FeaturedWheel";
import { PageContainer } from "@/components/common/PageContainer";
import { SEO } from "@/components/common/SEO";
import { HubGrid } from "@/components/shell/HubGrid";
import { PLAY_DRILLS } from "@/components/shell/hubData";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** Aba Jogar: a Roda em destaque, os minigames e os treinos de frase. */
export default function ArcadePage() {
	return (
		<PageContainer className="space-y-10">
			<SEO
				title="Jogar"
				description="Minigames e treinos rápidos de inglês no PobreLingo."
			/>
			<PageHeader
				titleAs="h1"
				variant="plain"
				icon={<Gamepad2 aria-hidden="true" />}
				title="Jogar"
				description="Minigames rápidos e treinos de frase para praticar brincando."
			/>

			<FeaturedWheel />

			<Section title="Minigames" spacing="none">
				<ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{arcadeGames.map((game) => (
						<li key={game.id} className="min-w-0">
							<Link
								to={game.href}
								aria-label={`Jogar ${game.title}`}
								className="sn-card-surface group flex h-full flex-col gap-3 rounded-2xl p-4 transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							>
								<div className="flex items-start justify-between gap-2">
									<span
										className={cn(
											"grid h-12 w-12 place-items-center rounded-2xl",
											game.bgColor,
										)}
									>
										<game.icon
											className={cn("h-6 w-6", game.color)}
											aria-hidden="true"
										/>
									</span>
									<Badge variant="secondary">{game.cefr}</Badge>
								</div>
								<div className="flex-1">
									<h3 className="font-display text-lg font-bold">
										{game.title}
									</h3>
									<p className="line-clamp-2 text-sm text-muted-foreground">
										{game.description}
									</p>
								</div>
								<div className="flex items-center justify-between gap-2">
									<Badge variant="secondary">{game.difficulty}</Badge>
									<Badge tone="gold" variant="secondary">
										{game.xp}
									</Badge>
								</div>
							</Link>
						</li>
					))}
				</ul>
			</Section>

			<HubGrid
				title="Treinos de frase"
				description="Monte, corrija e complete frases em poucos minutos."
				links={PLAY_DRILLS}
			/>
		</PageContainer>
	);
}
