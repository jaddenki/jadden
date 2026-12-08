export interface CuriusLink {
	id: number;
	link: string;
	title: string;
	toRead: boolean;
	createdDate: string;
	highlights: string[];
}

interface RawBookmark {
	id: number;
	isToRead: boolean;
	createdAt: string;
	link: { url: string; title: string };
	highlights?: { text: string }[];
}

interface ListInput {
	userId: string;
	page: number;
	limit: number;
	filter?: "toRead";
}

const API = "https://curius.app/trpc";
const LIMIT = 100;
const MAX_PAGES = 20;

async function fetchPage(input: ListInput): Promise<RawBookmark[]> {
	const params = new URLSearchParams({ input: JSON.stringify(input) });
	const res = await fetch(`${API}/bookmark.listByHandle?${params}`);
	if (!res.ok) throw new Error(`Curius ${res.status}: ${await res.text()}`);
	const json = (await res.json()) as { result?: { data?: { bookmarks?: RawBookmark[] } } };
	return json.result?.data?.bookmarks ?? [];
}

async function fetchAll(userId: string, filter?: "toRead"): Promise<RawBookmark[]> {
	const all: RawBookmark[] = [];
	for (let page = 0; page < MAX_PAGES; page++) {
		const items = await fetchPage({ userId, page, limit: LIMIT, filter });
		all.push(...items);
		if (items.length < LIMIT) break;
	}
	return all;
}

function toLink(item: RawBookmark): CuriusLink {
	return {
		id: item.id,
		link: item.link.url,
		title: item.link.title,
		toRead: item.isToRead === true,
		createdDate: item.createdAt,
		highlights: (item.highlights ?? []).map((h) => h.text.trim()).filter(Boolean),
	};
}

// The unfiltered list omits to-read items, so both lists are fetched.
export async function fetchCuriusLinks(userId: number): Promise<CuriusLink[]> {
	try {
		const [read, toRead] = await Promise.all([
			fetchAll(String(userId)),
			fetchAll(String(userId), "toRead"),
		]);
		const seen = new Set<number>();
		return [...toRead, ...read]
			.filter((item) => !seen.has(item.id) && seen.add(item.id))
			.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
			.map(toLink);
	} catch (error) {
		console.error("[curius]", error);
		return [];
	}
}

export async function fetchRecentCurius(userId: number, count: number): Promise<CuriusLink[]> {
	try {
		const items = await fetchPage({ userId: String(userId), page: 0, limit: count });
		return items.map(toLink);
	} catch (error) {
		console.error("[curius]", error);
		return [];
	}
}
