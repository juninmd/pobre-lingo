import { Library, RefreshCw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { SEO } from "@/components/common/SEO";
import { ContentCard } from "@/components/content/ContentCard";
import { Button } from "@/components/ui/button";
import { useContentShelf } from "@/hooks/useContentShelf";
import {
	CONTENT_KINDS,
	type ContentKind,
	KIND_LABELS,
} from "@/lib/contentPacks/types";

type KindFilter = ContentKind | "all";

const SOURCE_LABEL = {
	server: "Atualizado pelo servidor",
	cache: "Salvo neste aparelho",
	starter: "Pacote do app",
} as const;

export default function ContentShelfPage() {
	const { items, source, status, version, refresh } = useContentShelf();
	const [kind, setKind] = useState<KindFilter>("all");
	const [term, setTerm] = useState("");

	const filtered = useMemo(() => {
		const query = term.trim().toLocaleLowerCase("pt-BR");
		return items.filter((item) => {
			if (kind !== "all" && item.kind !== kind) return false;
			if (!query) return true;
			return [
				item.title,
				item.body.pt,
				item.body.en ?? "",
				...(item.body.examples ?? []),
			].some((text) => text.toLocaleLowerCase("pt-BR").includes(query));
		});
	}, [items, kind, term]);

	return (
		<PageContainer className="max-w-5xl mx-auto space-y-5">
			<SEO
				title="Prateleira de conteúdo"
				description="Dicas curtas de inglês: falsos amigos, combinações, conectores, expressões, pronúncia e inglês de trabalho."
			/>
			<PageHeader
				title="Prateleira"
				description="Conteúdo curto e direto, separado por nível. Atualiza sozinho quando o servidor publica novidades."
				icon={Library}
				iconClassName="text-brand-violet"
			/>

			<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
				<label className="relative flex-1">
					<span className="sr-only">Buscar no conteúdo</span>
					<Search
						className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
						aria-hidden="true"
					/>
					<input
						type="search"
						value={term}
						onChange={(event) => setTerm(event.target.value)}
						placeholder="Buscar dica, palavra ou expressão…"
						className="w-full rounded-xl border bg-background py-2 pe-3 ps-9 text-sm focus-visible:outline-2 focus-visible:outline-primary"
					/>
				</label>
				<div className="flex items-center gap-2 text-xs text-muted-foreground">
					<span aria-live="polite">
						{status === "offline"
							? "Sem servidor: usando o que está no aparelho"
							: SOURCE_LABEL[source]}{" "}
						· v{version}
					</span>
					<Button
						size="icon"
						variant="ghost"
						aria-label="Atualizar conteúdo"
						disabled={status === "loading"}
						onClick={() => void refresh()}
					>
						<RefreshCw
							className={`h-4 w-4 ${status === "loading" ? "animate-spin" : ""}`}
							aria-hidden="true"
						/>
					</Button>
				</div>
			</div>

			<div className="flex flex-wrap gap-1.5">
				<Button
					size="sm"
					variant={kind === "all" ? "default" : "outline"}
					aria-pressed={kind === "all"}
					onClick={() => setKind("all")}
				>
					Tudo
				</Button>
				{CONTENT_KINDS.map((item) => (
					<Button
						key={item}
						size="sm"
						variant={kind === item ? "default" : "outline"}
						aria-pressed={kind === item}
						onClick={() => setKind(item)}
					>
						{KIND_LABELS[item]}
					</Button>
				))}
			</div>

			<p className="text-xs text-muted-foreground">
				{filtered.length} de {items.length} dicas
			</p>

			{filtered.length === 0 ? (
				<p className="rounded-xl border p-6 text-sm text-muted-foreground">
					Nada encontrado com esse filtro. Tente outro tipo ou limpe a busca.
				</p>
			) : (
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{filtered.map((item) => (
						<ContentCard key={item.id} item={item} />
					))}
				</div>
			)}
		</PageContainer>
	);
}
