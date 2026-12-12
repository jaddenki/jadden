import { getCollection, type CollectionEntry } from "astro:content";

export type BlogPost = CollectionEntry<"blog">;

export async function getEntries(): Promise<BlogPost[]> {
	const entries = await getCollection("blog", ({ data }) => !data.draft);
	return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

// "10 2026", matching the homepage project list.
export function formatIndexDate(date: Date): string {
	const month = String(date.getUTCMonth() + 1).padStart(2, "0");
	return `${month} ${date.getUTCFullYear()}`;
}

export function formatPostDate(date: Date): string {
	return date.toLocaleDateString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
		timeZone: "UTC",
	});
}

interface IndexEntry {
	id: string;
	title: string;
	date?: Date;
}

// Pages are living lists kept out of the post feed.
export async function getIndex(): Promise<{ posts: IndexEntry[]; lists: IndexEntry[] }> {
	const posts: IndexEntry[] = [];
	const lists: IndexEntry[] = [];
	for (const { id, data } of await getEntries()) {
		(data.page ? lists : posts).push({ id, title: data.title, date: data.date });
	}
	lists.push({ id: "uses", title: "Uses" }, { id: "log", title: "Log" }, { id: "reading", title: "Reading" });
	return { posts, lists };
}
