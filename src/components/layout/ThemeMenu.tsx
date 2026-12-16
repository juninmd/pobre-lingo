import { DropdownMenu, SONIDO_THEMES } from "@juninmd/sonido";
import { Palette } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import type { Theme } from "@/lib/themes";

/** Troca rápida entre os temas do Sonido. Os mesmos temas estão em Ajustes. */
export function ThemeMenu() {
	const { theme, setTheme } = useTheme();
	return (
		<DropdownMenu>
			<DropdownMenu.Trigger
				aria-label="Tema"
				className="sn-button sn-button--ghost sn-button--icon"
			>
				<Palette className="h-5 w-5" aria-hidden="true" />
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end">
				<DropdownMenu.Label>Tema</DropdownMenu.Label>
				<DropdownMenu.RadioGroup
					value={theme}
					onValueChange={(value) => setTheme(value as Theme)}
				>
					{SONIDO_THEMES.map((option) => (
						<DropdownMenu.RadioItem key={option.id} value={option.id}>
							{option.label}
						</DropdownMenu.RadioItem>
					))}
				</DropdownMenu.RadioGroup>
			</DropdownMenu.Content>
		</DropdownMenu>
	);
}
