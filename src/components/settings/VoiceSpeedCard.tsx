import { SettingSwitch } from "@juninmd/sonido";
import { Volume2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { tts } from "@/lib/tts";
import { cn } from "@/lib/utils";
import {
	loadVoicePrefs,
	saveVoicePrefs,
	VOICE_SPEEDS,
	type VoicePrefs,
	type VoiceSpeed,
} from "@/lib/voiceSpeed";

const LABELS: Record<VoiceSpeed, string> = {
	0.75: "Devagar",
	1: "Normal",
	1.25: "Rápido",
};

const SAMPLE = "Could you say that again, a little slower, please?";

/** Velocidade da voz em inglês para o app todo, com uma frase para testar. */
export function VoiceSpeedCard() {
	const [prefs, setPrefs] = useState<VoicePrefs>(loadVoicePrefs);

	const update = (patch: Partial<VoicePrefs>) => {
		const next = { ...prefs, ...patch };
		saveVoicePrefs(next);
		setPrefs(next);
	};

	return (
		<Card className="glass-card">
			<CardHeader>
				<CardTitle className="flex items-center gap-2 text-lg">
					<Volume2 className="h-5 w-5 text-primary" aria-hidden="true" />
					Voz em inglês
				</CardTitle>
				<CardDescription>
					Vale para toda frase que o app lê em voz alta: revisão, ditado,
					dicionário, histórias e a Mika.
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4">
				<fieldset className="space-y-2">
					<legend className="text-sm font-semibold">Velocidade</legend>
					<div className="grid grid-cols-3 gap-2">
						{VOICE_SPEEDS.map((speed) => (
							<button
								key={speed}
								type="button"
								aria-pressed={prefs.speed === speed}
								onClick={() => update({ speed })}
								className={cn(
									"rounded-xl border-2 px-2 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
									prefs.speed === speed
										? "border-primary bg-primary/10"
										: "border-border hover:border-primary/50",
								)}
							>
								<span className="block text-sm font-bold">{LABELS[speed]}</span>
								<span className="block text-xs tabular-nums text-muted-foreground">
									{String(speed).replace(".", ",")}×
								</span>
							</button>
						))}
					</div>
				</fieldset>
				<SettingSwitch
					label="Repetir mais devagar"
					description="Tocou de novo a mesma frase em até 8 segundos? Ela volta 20% mais lenta."
					checked={prefs.slowerOnRepeat}
					onChange={(slowerOnRepeat) => update({ slowerOnRepeat })}
				/>
				<Button
					variant="outline"
					size="sm"
					className="gap-2"
					onClick={() => tts.speak(SAMPLE)}
				>
					<Volume2 className="h-4 w-4" aria-hidden="true" />
					Ouvir exemplo
				</Button>
			</CardContent>
		</Card>
	);
}
