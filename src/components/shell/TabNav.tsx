import { BottomNav, NavRail } from "@juninmd/sonido";
import { useLocation, useNavigate } from "react-router-dom";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { routeHref } from "@/lib/baseUrl";
import { NAV_TABS, type NavTab, tabForPath } from "./navTabs";
import { useSpaLinks } from "./useSpaLinks";

const icon = (tab: NavTab) => (
	<tab.icon className="h-5 w-5" aria-hidden="true" />
);

/**
 * As quatro abas. Do md para cima, o `NavRail` do Sonido (só ícones até o lg);
 * no celular, a `BottomNav` fixa ao alcance do polegar.
 */
export function TabNav() {
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const active = tabForPath(pathname);
	const onClickCapture = useSpaLinks();
	const md = useMediaQuery("(min-width: 768px)");
	const wide = useMediaQuery("(min-width: 1024px)");
	const goTo = (id: string) => {
		const tab = NAV_TABS.find((t) => t.id === id);
		if (tab) navigate(tab.href);
	};

	// Só um menu fica montado: dois landmarks com o mesmo nome confundem leitores de tela.
	if (md)
		return (
			<NavRail
				label="Menu principal"
				compact={!wide}
				className="shrink-0 self-start"
				value={active}
				onChange={() => {}}
				onClickCapture={onClickCapture}
				groups={[
					{
						items: NAV_TABS.map((tab) => ({
							key: tab.id,
							label: tab.label,
							icon: icon(tab),
							href: routeHref(tab.href),
						})),
					},
				]}
			/>
		);
	return (
		<BottomNav
			label="Menu principal"
			className="tab-nav fixed inset-x-2 bottom-2 z-30 md:hidden"
			value={active}
			onChange={goTo}
			items={NAV_TABS.map((tab) => ({
				id: tab.id,
				label: tab.label,
				icon: icon(tab),
			}))}
		/>
	);
}
