import { Tooltip } from "@juninmd/sonido";
import { Badge } from "@/components/ui/badge";
import { type CEFRLevel, cefrConfig } from "@/lib/cefr";
import { cn } from "@/lib/utils";

interface CefrBadgeProps {
	level: CEFRLevel;
	className?: string;
	showDescriptionOnHover?: boolean;
}

export function CefrBadge({
	level,
	className,
	showDescriptionOnHover = true,
}: CefrBadgeProps) {
	const config = cefrConfig[level];
	if (!config) return null;

	const badge = (
		<Badge
			className={cn(
				"cursor-help select-none border px-2 py-0.5 text-[13px] font-bold",
				config.badgeClass,
				config.borderColor,
				className,
			)}
		>
			{level}
		</Badge>
	);

	if (!showDescriptionOnHover) {
		return badge;
	}

	return (
		<Tooltip
			content={
				<span className="block max-w-xs space-y-1">
					<span className="block font-semibold">{config.label}</span>
					<span className="block text-[13px]">{config.description}</span>
				</span>
			}
		>
			{badge}
		</Tooltip>
	);
}
