import { matchSorterWithRankInfo, rankings } from "match-sorter";

/** A string or string-list property of the item, or a getter for the text to search. */
type SearchKey<T> = (keyof T & string) | ((item: T) => string | string[]);

export interface SearchFields<T> {
	/** Short fields such as names, matched loosely; of equally good matches, the one in the earlier key wins. */
	keys: readonly SearchKey<T>[];
	/** Long text: only whole-substring matches count, since loose matching would match nearly anything. */
	prose?: readonly SearchKey<T>[];
}

/** A substring of prose ranks below an acronym of a short field and above any match with gaps. */
const PROSE_RANK = 1.75;

/** Small enough to only break ties between equal ranks. */
const KEY_ORDER_PENALTY = 0.001;

/** A loose match may spread its letters over at most this many characters per letter typed. */
const MAX_SPREAD_PER_LETTER = 1.5;

/**
 * Items matching every word of `query`, best match first; equally good matches keep their order in `items`.
 * Matching ignores case and accents and accepts prefixes, acronyms, and letters in order with gaps
 * ("nrse" finds "The Nurse").
 */
export function searchItems<T>(
	items: readonly T[],
	query: string,
	{ keys, prose = [] }: SearchFields<T>,
): readonly T[] {
	const terms = query.split(/\s+/).filter(Boolean);
	if (terms.length === 0) return items;

	let scores = new Map(items.map((item) => [item, 0]));
	for (const term of terms) {
		const pool = [...scores.keys()];
		const loosest = rankings.MATCHES + 1 / (MAX_SPREAD_PER_LETTER * term.length);
		const best = new Map<T, number>();
		for (const { item, keyIndex, rank } of matchSorterWithRankInfo(pool, term, { keys, sorter: (ranked) => ranked })) {
			if (rank >= loosest) best.set(item, rank - keyIndex * KEY_ORDER_PENALTY);
		}
		const inProse = matchSorterWithRankInfo(pool, term, {
			keys: prose,
			sorter: (ranked) => ranked,
			threshold: rankings.CONTAINS,
		});
		for (const { item } of inProse) {
			best.set(item, Math.max(best.get(item) ?? 0, PROSE_RANK));
		}
		for (const [item, rank] of best) {
			best.set(item, rank + (scores.get(item) ?? 0));
		}
		scores = best;
	}

	return items.filter((item) => scores.has(item)).sort((a, b) => (scores.get(b) ?? 0) - (scores.get(a) ?? 0));
}

export function matchesSelection<V>(selected: readonly V[], value: V): boolean {
	return selected.length === 0 || selected.includes(value);
}

export function inRange(value: number, min: number | null, max: number | null): boolean {
	return (min === null || value >= min) && (max === null || value <= max);
}
