export type DivisionId =
	| "bronze"
	| "prata"
	| "ouro"
	| "safira"
	| "rubi"
	| "esmeralda"
	| "ametista"
	| "perola"
	| "obsidiana"
	| "diamante";

export type Division = {
	id: DivisionId;
	namePt: string;
	/** Quantos sobem no fim da semana. */
	promote: number;
	/** Quantos caem no fim da semana. */
	demote: number;
	badgeClass: string;
	ringClass: string;
};

/**
 * Dez divisões, como no Duolingo, mas com 10 participantes (você + 9 rivais).
 * As faixas de promoção encolhem conforme a divisão sobe.
 */
export const DIVISIONS: Division[] = [
	{
		id: "bronze",
		namePt: "Bronze",
		promote: 4,
		demote: 0,
		badgeClass: "bg-amber-700 text-white",
		ringClass: "text-amber-600",
	},
	{
		id: "prata",
		namePt: "Prata",
		promote: 3,
		demote: 2,
		badgeClass: "bg-slate-500 text-white",
		ringClass: "text-slate-400",
	},
	{
		id: "ouro",
		namePt: "Ouro",
		promote: 3,
		demote: 2,
		badgeClass: "bg-yellow-500 text-black",
		ringClass: "text-yellow-500",
	},
	{
		id: "safira",
		namePt: "Safira",
		promote: 3,
		demote: 2,
		badgeClass: "bg-sky-600 text-white",
		ringClass: "text-sky-500",
	},
	{
		id: "rubi",
		namePt: "Rubi",
		promote: 2,
		demote: 2,
		badgeClass: "bg-rose-600 text-white",
		ringClass: "text-rose-500",
	},
	{
		id: "esmeralda",
		namePt: "Esmeralda",
		promote: 2,
		demote: 2,
		badgeClass: "bg-emerald-600 text-white",
		ringClass: "text-emerald-500",
	},
	{
		id: "ametista",
		namePt: "Ametista",
		promote: 2,
		demote: 2,
		badgeClass: "bg-violet-600 text-white",
		ringClass: "text-violet-500",
	},
	{
		id: "perola",
		namePt: "Pérola",
		promote: 2,
		demote: 2,
		badgeClass: "bg-pink-400 text-black",
		ringClass: "text-pink-400",
	},
	{
		id: "obsidiana",
		namePt: "Obsidiana",
		promote: 1,
		demote: 2,
		badgeClass: "bg-slate-800 text-white",
		ringClass: "text-slate-300",
	},
	{
		id: "diamante",
		namePt: "Diamante",
		promote: 0,
		demote: 2,
		badgeClass: "bg-cyan-500 text-black",
		ringClass: "text-cyan-400",
	},
];

export const FIRST_DIVISION: DivisionId = "bronze";

export function divisionById(id: DivisionId): Division {
	return DIVISIONS.find((division) => division.id === id) ?? DIVISIONS[0];
}

export function divisionIndex(id: DivisionId): number {
	const index = DIVISIONS.findIndex((division) => division.id === id);
	return index < 0 ? 0 : index;
}

export function nextDivision(id: DivisionId): DivisionId {
	return DIVISIONS[Math.min(DIVISIONS.length - 1, divisionIndex(id) + 1)].id;
}

export function previousDivision(id: DivisionId): DivisionId {
	return DIVISIONS[Math.max(0, divisionIndex(id) - 1)].id;
}
