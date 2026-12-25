import { NavRail } from "@juninmd/sonido";
import { Link, useLocation } from "react-router-dom";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { routeHref } from "@/lib/baseUrl";
import { NAV_TABS, type NavTab, tabForPath } from "./navTabs";
import { useSpaLinks } from "./useSpaLinks";

const icon = (tab: NavTab) => (
	<tab.icon className="h-5 w-5" aria-hidden="true" />
);

/**
 * As quatro abas. Do md para cima, o `NavRail` do Sonido (só ícones até o lg);
 * no celular, a barra fixa ao alcance do polegar. A `BottomNav` do Sonido só
 * desenha botões; aqui cada aba é um link, como no trilho: toque longo abre em
 * outra aba e o leitor de tela anuncia "link". O visual vem de `.sn-bottomnav`.
 */
export function TabNav() {
	const { pathname } = useLocation();
	const active = tabForPath(pathname);
	const onClickCapture = useSpaLinks();
	const md = useMediaQuery("(min-width: 768px)");
	const wide = useMediaQuery("(min-width: 1024px)");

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
		<nav
			aria-label="Menu principal"
			className="sn-bottomnav tab-nav fixed inset-x-2 bottom-2 z-30 md:hidden"
		>
			{NAV_TABS.map((tab) => (
				<Link
					key={tab.id}
					to={tab.href}
					aria-current={tab.id === active ? "page" : undefined}
				>
					<span className="sn-bottomnav__icon" aria-hidden="true">
						{icon(tab)}
					</span>
					{tab.label}
				</Link>
			))}
		</nav>
	);
}
