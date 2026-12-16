import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGamification } from "@/contexts/GamificationContext";
import { useToast } from "@/hooks/useToast";
import { claimOncePerDay } from "@/lib/claimOncePerDay";
import { cn } from "@/lib/utils";
import { Pobrelingo } from "./Pobrelingo";

const DAILY_BONUS_KEY = "pobrelingo_mascot_bonus_day";
const DAILY_BONUS_XP = 5;

interface MascotGreetingProps {
	message?: string;
	userName?: string;
	className?: string;
}

export function MascotGreeting({
	message,
	userName,
	className,
}: MascotGreetingProps) {
	const { xp, level, addXp } = useGamification();
	const { toast } = useToast();

	const TRENDY_GREETINGS = [
		"Microlearning é a chave! 5 minutos por dia fazem a diferença.",
		"Consistência vence a intensidade. Vamos praticar um pouco?",
		"A imersão diária cria o hábito. Pronto para mergulhar?",
		"Pequenos passos todos os dias. Vamos subir de nível?",
		"O segredo é não parar. Bora aprender inglês hoje?",
	];

	// Pick a stable greeting for the day based on the date
	const dayOfYear = Math.floor(
		(Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
			1000 /
			60 /
			60 /
			24,
	);

	const dynamicGreeting = userName
		? `Oi, ${userName}! ${TRENDY_GREETINGS[dayOfYear % TRENDY_GREETINGS.length]}`
		: `Oi! ${TRENDY_GREETINGS[dayOfYear % TRENDY_GREETINGS.length]}`;

	const greeting = message || dynamicGreeting;

	// Calculate Level Progress
	const currentLevelStartXP = (level - 1) ** 2 * 100;
	const nextLevelStartXP = level ** 2 * 100;
	const xpInCurrentLevel = xp - currentLevelStartXP;
	const xpRequiredForNextLevel = nextLevelStartXP - currentLevelStartXP;
	const progressPercent = Math.min(
		100,
		Math.max(0, (xpInCurrentLevel / xpRequiredForNextLevel) * 100),
	);

	return (
		<Card className={cn("reveal relative overflow-hidden", className)}>
			<CardContent className="flex flex-col items-center gap-4 p-5 sm:flex-row sm:gap-6 sm:p-6">
				<button
					type="button"
					aria-label="Coletar bônus diário de XP"
					className="flex-shrink-0 cursor-pointer rounded-lg transition-transform duration-150 hover:-translate-y-1 active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					onClick={() => {
						if (!claimOncePerDay(DAILY_BONUS_KEY)) {
							toast({
								title: "Bônus de hoje já coletado",
								description: "Volte amanhã para ganhar mais XP.",
							});
							return;
						}
						addXp(DAILY_BONUS_XP);
						toast({
							title: "Bônus Diário!",
							description: `PobreLingo está animado para aprender com você hoje! +${DAILY_BONUS_XP} XP`,
						});
					}}
				>
					<Pobrelingo
						width={120}
						height={120}
						emotion="excited"
						className="block"
						decorative
					/>
				</button>

				<div className="w-full min-w-0 flex-1">
					<div
						className={cn(
							"relative rounded-2xl rounded-tl-none border border-border bg-muted p-4",
						)}
					>
						<h2 className="mb-1 font-display text-lg font-bold text-primary">
							Vamos lá!
						</h2>
						<p className="text-muted-foreground text-sm sm:text-base mb-3">
							{greeting}
						</p>

						{/* Level Progress */}
						<div className="space-y-1">
							<div className="flex justify-between text-[13px] font-semibold text-muted-foreground">
								<span>Nível {level}</span>
								<span>
									{Math.floor(xpInCurrentLevel)} / {xpRequiredForNextLevel} XP
								</span>
							</div>
							<Progress value={progressPercent} aria-label={`Nível ${level}`} />
						</div>

						{/* Speech bubble tail */}
						<div
							className={cn(
								"absolute top-0 -left-2 h-4 w-4 -skew-x-12 border-l border-t border-border bg-muted",
							)}
							style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%)" }}
						></div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
