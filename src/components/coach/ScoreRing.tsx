type ScoreRingProps = {
	value: number;
	label: string;
};

const SIZE = 128;
const STROKE = 11;
const RADIUS = (SIZE - STROKE) / 2;

export function ScoreRing({ value, label }: ScoreRingProps) {
	const safe = Math.min(100, Math.max(0, Math.round(value)));
	const ratio = safe / 100;
	return (
		<div
			className="relative shrink-0"
			style={{ width: SIZE, height: SIZE }}
			role="img"
			aria-label={`${label}: ${safe} de 100`}
		>
			<svg width={SIZE} height={SIZE} aria-hidden="true" className="-rotate-90">
				<circle
					cx={SIZE / 2}
					cy={SIZE / 2}
					r={RADIUS}
					fill="none"
					strokeWidth={STROKE}
					className="stroke-secondary"
				/>
				<circle
					cx={SIZE / 2}
					cy={SIZE / 2}
					r={RADIUS}
					fill="none"
					strokeWidth={STROKE}
					strokeLinecap="round"
					pathLength={1}
					strokeDasharray={`${ratio} 1`}
					className="draw-stroke stroke-primary"
				/>
			</svg>
			<div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
				<span className="font-display text-3xl font-extrabold tabular-nums">
					{safe}
				</span>
				<span className="text-[11px] text-muted-foreground">de 100</span>
			</div>
		</div>
	);
}
