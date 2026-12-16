import { AppHeader } from "@juninmd/sonido";
import { GlobalSearchTrigger } from "@/components/common/GlobalSearchTrigger";
import { Pobrelingo } from "@/components/mascot/Pobrelingo";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { useSpaLinks } from "@/components/shell/useSpaLinks";
import { useGamification } from "@/contexts/GamificationContext";
import { routeHref } from "@/lib/baseUrl";
import { HeaderStats } from "./HeaderStats";
import { ThemeMenu } from "./ThemeMenu";

/** Topo do app (AppHeader do Sonido): marca, a busca ⌘K, moedas, avisos e tema. */
export function Header({ onSearchOpen }: { onSearchOpen: () => void }) {
	const { gems } = useGamification();
	const onClickCapture = useSpaLinks();
	const mascot = <Pobrelingo width={24} height={24} decorative />;

	return (
		<AppHeader
			className="app-header shrink-0"
			onClickCapture={onClickCapture}
			brand={
				<span className="flex items-center gap-2">
					{mascot}
					PobreLingo
				</span>
			}
			brandIcon={mascot}
			brandHref={routeHref("/")}
			search={<GlobalSearchTrigger onClick={onSearchOpen} />}
			searchCompact={<GlobalSearchTrigger compact onClick={onSearchOpen} />}
			actions={
				<>
					<HeaderStats gems={gems} />
					<NotificationCenter />
					<ThemeMenu />
				</>
			}
		/>
	);
}
