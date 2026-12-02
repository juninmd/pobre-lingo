type RadarPoint = { label: string; value: number };

type SkillRadarProps = {
	points: RadarPoint[];
	/** Rótulo acessível do gráfico. */
	label: string;
	size?: number;
};

const CENTER = 120;
const RADIUS = 78;
const RINGS = [0.25, 0.5, 0.75, 1];

const coordinates = (index: number, count: number, radius: number) => {
	const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
	return [CENTER + Math.cos(angle) * radius, CENTER + Math.sin(angle) * radius];
};

const polygon = (count: number, radius: number) =>
	Array.from({ length: count }, (_, index) => coordinates(index, count, radius))
		.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
		.join(" ");

/** Radar de 3 a 6 eixos, em SVG puro: sem biblioteca e sem canvas. */
export function SkillRadar({ points, label, size = 240 }: SkillRadarProps) {
	const count = points.length;
	const dataPolygon = points
		.map((point, index) => {
			const value = Math.min(100, Math.max(0, point.value)) / 100;
			return coordinates(index, count, RADIUS * value);
		})
		.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
		.join(" ");

	return (
		<figure className="flex flex-col items-center gap-2">
			<svg
				viewBox="-52 -24 344 292"
				role="img"
				aria-label={label}
				className="h-auto w-full max-w-[17rem] text-primary"
				style={{ width: size }}
			>
				{RINGS.map((ring) => (
					<polygon
						key={ring}
						points={polygon(count, RADIUS * ring)}
						className="fill-none stroke-border"
						strokeWidth={1}
					/>
				))}
				{points.map((point, index) => {
					const [x, y] = coordinates(index, count, RADIUS);
					const [labelX, labelY] = coordinates(index, count, RADIUS + 26);
					const anchor =
						Math.abs(labelX - CENTER) < 6
							? "middle"
							: labelX > CENTER
								? "start"
								: "end";
					return (
						<g key={point.label}>
							<line
								x1={CENTER}
								y1={CENTER}
								x2={x}
								y2={y}
								className="stroke-border"
								strokeWidth={1}
							/>
							<text
								x={labelX}
								y={labelY + 4}
								textAnchor={anchor}
								className="fill-muted-foreground text-[10px] font-semibold"
							>
								{point.label}
							</text>
						</g>
					);
				})}
				<polygon
					points={dataPolygon}
					className="fill-primary/20 stroke-primary"
					strokeWidth={2}
					strokeLinejoin="round"
				/>
				{points.map((point, index) => {
					const value = Math.min(100, Math.max(0, point.value)) / 100;
					const [x, y] = coordinates(index, count, RADIUS * value);
					return (
						<circle
							key={`${point.label}-dot`}
							cx={x}
							cy={y}
							r={3}
							className="fill-primary"
						/>
					);
				})}
			</svg>
			<ul className="sr-only">
				{points.map((point) => (
					<li key={point.label}>
						{point.label}: {point.value} de 100
					</li>
				))}
			</ul>
		</figure>
	);
}
