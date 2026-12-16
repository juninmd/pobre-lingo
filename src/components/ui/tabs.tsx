import { Tabs as SonidoTabs, type TabsRootProps } from "@juninmd/sonido";
import * as React from "react";

/**
 * Abas do Sonido em partes. A aba ativa fica guardada aqui para que o
 * conteúdo das abas escondidas não seja montado (como antes), em vez de só
 * ficar com `hidden`.
 */
const ActiveTab = React.createContext<string | undefined>(undefined);

function Tabs({
	value,
	defaultValue = "",
	onValueChange,
	variant = "pill",
	...props
}: TabsRootProps) {
	const [inner, setInner] = React.useState(defaultValue);
	const active = value ?? inner;
	const change = (next: string) => {
		if (value === undefined) setInner(next);
		onValueChange?.(next);
	};
	return (
		<ActiveTab.Provider value={active}>
			<SonidoTabs.Root
				value={active}
				onValueChange={change}
				variant={variant}
				{...props}
			/>
		</ActiveTab.Provider>
	);
}

const TabsList = SonidoTabs.List;
const TabsTrigger = SonidoTabs.Trigger;

function TabsContent({
	value,
	children,
	...props
}: React.ComponentProps<typeof SonidoTabs.Content>) {
	const active = React.useContext(ActiveTab);
	return (
		<SonidoTabs.Content value={value} {...props}>
			{active === value ? children : null}
		</SonidoTabs.Content>
	);
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
