import { Coins, Flame, Shield, ShieldCheck } from "lucide-react";
import { WeekStrip } from "@/components/today/WeekStrip";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGamification } from "@/contexts/GamificationContext";
import { useStreakShield } from "@/hooks/useStreakShield";
import { useToast } from "@/hooks/useToast";
import { GRACE_DAYS } from "@/lib/streak";
import { MAX_SHIELDS, SHIELD_PRICE } from "@/lib/streakShield";
import { cn } from "@/lib/utils";

const SLOTS = Array.from({ length: MAX_SHIELDS }, (_, i) => `slot-${i}`);

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/**
 * A ofensiva com a semana à vista e o protetor: o único lugar em que as
 * PobreCoins compram alguma coisa.
 */
export function StreakShieldCard() {
	const { streak } = useGamification();
	const { shields, gems, buy, savedToday } = useStreakShield();
	const { toast } = useToast();
	const full = shields >= MAX_SHIELDS;
	const missing = Math.max(0, SHIELD_PRICE - gems);

	const onBuy = () => {
		const result = buy();
		if (!result.ok) return;
		toast({
			title: "Protetor guardado",
			description: `Agora você tem ${result.shields} de ${MAX_SHIELDS}. Ele só é gasto se você faltar mais de ${GRACE_DAYS} dia.`,
		});
	};

	return (
		<Card aria-labelledby="streak-title">
			<CardContent className="space-y-4 p-5">
				<div className="flex items-center gap-3">
					<span
						className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-coral text-white dark:text-ink"
						aria-hidden="true"
					>
						<Flame className="h-6 w-6" />
					</span>
					<div className="min-w-0">
						<h2 id="streak-title" className="font-display text-lg font-bold">
							{streak > 0
								? `${streak} ${plural(streak, "dia seguido", "dias seguidos")}`
								: "Comece sua ofensiva hoje"}
						</h2>
						<p className="text-sm text-muted-foreground">
							Faltar {GRACE_DAYS} dia não zera a ofensiva. Cada protetor cobre
							mais um.
						</p>
					</div>
				</div>

				<WeekStrip />

				{savedToday && (
					<p
						role="status"
						className="flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-sm"
					>
						<ShieldCheck
							className="mt-0.5 h-4 w-4 shrink-0 text-primary"
							aria-hidden="true"
						/>
						{savedToday.used === 1
							? "Um protetor salvou"
							: `${savedToday.used} protetores salvaram`}{" "}
						sua ofensiva de {savedToday.streak}{" "}
						{plural(savedToday.streak, "dia", "dias")}.
					</p>
				)}

				<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3">
					<div className="flex items-center gap-2">
						<span className="flex gap-1" aria-hidden="true">
							{SLOTS.map((slot, i) => (
								<Shield
									key={slot}
									className={cn(
										"h-5 w-5",
										i < shields
											? "fill-primary text-primary"
											: "text-muted-foreground/50",
									)}
								/>
							))}
						</span>
						<span className="text-sm font-semibold">
							{shields} de {MAX_SHIELDS}{" "}
							{plural(MAX_SHIELDS, "protetor", "protetores")}
						</span>
					</div>
					<Button size="sm" onClick={onBuy} disabled={full || missing > 0}>
						<Coins className="h-4 w-4" aria-hidden="true" />
						{full
							? "Estoque cheio"
							: missing > 0
								? `Faltam ${missing} PobreCoins`
								: `Comprar por ${SHIELD_PRICE}`}
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
