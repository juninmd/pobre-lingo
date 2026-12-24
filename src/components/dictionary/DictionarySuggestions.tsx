import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface DictionarySuggestionsProps {
	query: string;
	suggestions: string[];
	onSelect: (word: string) => void;
	onClear: () => void;
}

/** Estado vazio do dicionário com sugestões para erros de digitação. */
export function DictionarySuggestions({
	query,
	suggestions,
	onSelect,
	onClear,
}: DictionarySuggestionsProps) {
	const term = query.trim();

	return (
		<Card className="glass-card">
			<CardContent className="flex flex-col items-center gap-4 px-4 py-12 text-center">
				<div className="grid h-14 w-14 place-items-center rounded-2xl bg-muted">
					<SearchX
						className="h-7 w-7 text-muted-foreground"
						aria-hidden="true"
					/>
				</div>
				<div className="space-y-2">
					<p className="font-display text-lg font-bold">
						Nenhuma palavra encontrada para “{term}”
					</p>
					{suggestions.length > 0 ? (
						<>
							<p className="text-sm text-muted-foreground">Você quis dizer:</p>
							<div className="flex flex-wrap justify-center gap-2 pt-1">
								{suggestions.map((word) => (
									<Button
										key={word}
										variant="outline"
										size="sm"
										onClick={() => onSelect(word)}
										aria-label={`Buscar por ${word}`}
									>
										{word}
									</Button>
								))}
							</div>
						</>
					) : (
						<p className="text-sm text-muted-foreground">
							Tente buscar em inglês ou em português, sem acentos.
						</p>
					)}
				</div>
				<Button variant="ghost" size="sm" onClick={onClear}>
					Limpar busca
				</Button>
			</CardContent>
		</Card>
	);
}
