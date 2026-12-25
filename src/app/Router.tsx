import { Loader2 } from "lucide-react";
import { Suspense } from "react";
import {
	createBrowserRouter,
	createHashRouter,
	Navigate,
	type RouteObject,
	RouterProvider,
} from "react-router-dom";
import { ROUTER_BASENAME } from "@/lib/baseUrl";
import { IS_DESKTOP } from "@/lib/platform";
import { RouteError } from "../components/layout/RouteError";
import Layout from "./Layout";
import { pageRoutes } from "./routes";

export const appRoutes: RouteObject[] = [
	{
		path: "/",
		element: <Layout />,
		// Layout itself failed: nothing of the shell survives, so show a full page.
		errorElement: <RouteError fullPage />,
		children: [
			{
				// A page that fails (e.g. a stale chunk) keeps the sidebar and header.
				errorElement: <RouteError />,
				children: [
					// Endereço antigo da jornada, que hoje mora na aba Aprender.
					{ path: "curriculum", element: <Navigate to="/learn" replace /> },
					...pageRoutes.map(({ Component, ...route }) => ({
						...route,
						element: (
							<Suspense
								fallback={
									<div
										role="status"
										aria-label="Carregando página"
										className="flex justify-center py-12"
									>
										<Loader2 className="h-8 w-8 animate-spin text-primary" />
									</div>
								}
							>
								<Component />
							</Suspense>
						),
					})),
				],
			},
		],
	},
];

let browserRouter: ReturnType<typeof createBrowserRouter> | undefined;

export function Router() {
	// Created on first render, not on import, so tests can reuse `appRoutes`.
	// Desktop (Tauri) não reescreve rotas para o index.html: usa hash.
	browserRouter ??= IS_DESKTOP
		? createHashRouter(appRoutes)
		: createBrowserRouter(appRoutes, { basename: ROUTER_BASENAME });
	return <RouterProvider router={browserRouter} />;
}
