import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = resolve(process.cwd(), "src");
const SONIDO_CSS = resolve(
	process.cwd(),
	"node_modules/@juninmd/sonido/dist/css",
);

/** Componentes cujo CSS mora no arquivo de outro. */
const CSS_FILE: Record<string, string> = { SettingSwitch: "SettingRow" };

const IMPORT =
	/(?:import|export)\s+(type\s+)?\{([^}]*)\}\s+from\s+"@juninmd\/sonido"/g;

/** Nomes de componente (PascalCase) que `code` importa (ou reexporta) do Sonido como valor. */
function sonidoComponents(code: string): string[] {
	return [...code.matchAll(IMPORT)]
		.filter(([, typeOnly]) => !typeOnly)
		.flatMap(([, , names]) => names.split(","))
		.map((name) => name.trim().split(/\s+as\s+/)[0])
		.filter((name) => /^[A-Z][a-z]/.test(name));
}

const sources = readdirSync(SRC, { recursive: true, encoding: "utf8" })
	.filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
	.map((file) => readFileSync(join(SRC, file), "utf8"));
const used = [...new Set(sources.flatMap(sonidoComponents))].sort();
const stylesheet = readFileSync(join(SRC, "styles/sonido.css"), "utf8");

describe("CSS do Sonido por componente", () => {
	it("acha os componentes importados, sem os tipos", () => {
		const code =
			'import { Alert, type AlertProps, SONIDO_THEMES } from "@juninmd/sonido";';
		expect(sonidoComponents(code)).toEqual(["Alert"]);
		expect(used).toContain("Button");
	});

	it.each(used)("%s tem o CSS em src/styles/sonido.css", (name) => {
		const file = CSS_FILE[name] ?? name;
		expect(existsSync(join(SONIDO_CSS, `${file}.css`))).toBe(true);
		expect(stylesheet).toContain(`"@juninmd/sonido/css/${file}.css"`);
	});

	// Classe do Sonido escrita à mão (sem o componente): o teste acima não a vê.
	it("tem a regra de cada classe sn-* usada direto no código", () => {
		const full = readFileSync(join(SONIDO_CSS, "../sonido.css"), "utf8");
		const ours = [...stylesheet.matchAll(/sonido\/css\/(\w+)\.css/g)]
			.map(([, file]) => readFileSync(join(SONIDO_CSS, `${file}.css`), "utf8"))
			.join("");
		const classes = new Set(
			sources.join("").match(/\bsn-[a-z][\w-]*[a-z0-9]\b/g),
		);
		const missing = [...classes].filter(
			(name) => full.includes(`.${name}{`) && !ours.includes(`.${name}{`),
		);
		expect(classes).toContain("sn-field__control");
		expect(missing).toEqual([]);
	});

	it("não importa o pacote inteiro", () => {
		const globals = readFileSync(join(SRC, "globals.css"), "utf8");
		expect(globals).not.toContain("@juninmd/sonido/styles.css");
	});
});
