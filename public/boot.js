// Roda antes da primeira pintura. Arquivo externo porque a CSP do site não
// permite script inline.
(() => {
	// 1. Tema salvo, para a casca não piscar em branco no tema escuro.
	//    Mesma regra de resolveTheme (src/lib/themes.ts).
	const root = document.documentElement;
	// Os temas são os do Sonido (`data-theme`); os claros não levam `dark`.
	const THEMES = [
		"dark",
		"light",
		"hueco-mundo",
		"canto",
		"canto-claro",
		"dracula",
		"glass",
		"aurora",
	];
	const LIGHT = ["light", "canto-claro"];
	let theme = "canto-claro";
	try {
		const stored = localStorage.getItem("vite-ui-theme");
		if (stored === "pobre-lingo") theme = "canto";
		else if (THEMES.includes(stored)) theme = stored;
	} catch {
		// Armazenamento bloqueado: segue no tema padrão.
	}
	root.setAttribute("data-theme", theme);
	if (!LIGHT.includes(theme)) root.classList.add("dark");

	// 2. Na tela inicial, adianta os chunks dela. O build deixa a lista em
	//    <link rel="home-preload" data-home="<base>"> inertes
	//    (config/preloadHomeRoute.ts); em outras rotas eles ficam inertes e
	//    nada extra é baixado. `data-home` é a URL da tela inicial: "/" ou
	//    "/pobre-lingo/" quando o app é servido num subcaminho.
	for (const hint of document.querySelectorAll('link[rel="home-preload"]')) {
		if (location.pathname !== hint.dataset.home) return;
		const link = document.createElement("link");
		link.rel = "modulepreload";
		link.crossOrigin = "";
		link.href = hint.href;
		document.head.appendChild(link);
	}
})();
