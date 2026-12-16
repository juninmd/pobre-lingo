import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import {
	applyTheme,
	DEFAULT_THEME,
	resolveTheme,
	type Theme,
} from "@/lib/themes";

export type { Theme } from "@/lib/themes";

type ThemeProviderProps = {
	children: React.ReactNode;
	defaultTheme?: Theme;
	storageKey?: string;
};

type ThemeProviderState = {
	theme: Theme;
	setTheme: (theme: Theme) => void;
};

const initialState: ThemeProviderState = {
	theme: DEFAULT_THEME,
	setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

/** Storage may be blocked or hold a stale/edited value: never trust it. */
function readTheme(storageKey: string, fallback: Theme): Theme {
	try {
		return resolveTheme(localStorage.getItem(storageKey), fallback);
	} catch {
		return fallback;
	}
}

export function ThemeProvider({
	children,
	defaultTheme = DEFAULT_THEME,
	storageKey = "vite-ui-theme",
	...props
}: ThemeProviderProps) {
	const [theme, setTheme] = useState<Theme>(() =>
		readTheme(storageKey, defaultTheme),
	);

	useEffect(() => {
		applyTheme(theme);
	}, [theme]);

	const changeTheme = useCallback(
		(next: Theme) => {
			try {
				localStorage.setItem(storageKey, next);
			} catch {
				// Storage is full or blocked: the theme still applies for this session.
			}
			setTheme(next);
		},
		[storageKey],
	);

	const value = useMemo(
		() => ({ theme, setTheme: changeTheme }),
		[theme, changeTheme],
	);

	return (
		<ThemeProviderContext.Provider {...props} value={value}>
			{children}
		</ThemeProviderContext.Provider>
	);
}

export const useTheme = () => {
	const context = useContext(ThemeProviderContext);

	if (context === undefined)
		throw new Error("useTheme must be used within a ThemeProvider");

	return context;
};
