import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import { visit } from "unist-util-visit";
import { toString as mdastToString } from "mdast-util-to-string";
import { PRIMITIVES_RELEASES_SLUG, RELEASES_PAGE_SIZE } from "@utils/releases-paths";

export {
	PRIMITIVES_RELEASES_PATH,
	PRIMITIVES_RELEASES_SLUG,
	RELEASES_PAGE_SIZE,
	getPrimitivesReleasesHref,
	normalizePrimitivesDocsSlug,
} from "@utils/releases-paths";

const RELEASES_MDX_PATH = path.join(process.cwd(), "data", `${PRIMITIVES_RELEASES_SLUG}.mdx`);

interface MdNode {
	type: string;
	depth?: number;
	children?: MdNode[];
}

interface ReleaseHeading {
	depth: number;
	text: string;
	id: string;
}

interface ParsedReleases {
	frontmatter: string;
	preamble: string;
	sections: string[];
	headings: ReleaseHeading[];
	pageCount: number;
}

export interface PrimitivesReleasesPage {
	page: number;
	pageCount: number;
	source: string;
	headingIds: string[];
	headingPages: Record<string, number>;
}

export function getPrimitivesReleasesPageCount() {
	return parseReleases().pageCount;
}

export function getPrimitivesReleasesPage(page: number): PrimitivesReleasesPage {
	const parsed = parseReleases();

	if (!Number.isInteger(page) || page < 1 || page > parsed.pageCount) {
		throw new Error(`Invalid releases page: ${page}`);
	}

	const start = (page - 1) * RELEASES_PAGE_SIZE;
	const pageSections = parsed.sections.slice(start, start + RELEASES_PAGE_SIZE);
	const source = `${parsed.frontmatter}${parsed.preamble}${pageSections.join("")}`;

	return {
		page,
		pageCount: parsed.pageCount,
		source,
		headingIds: getPageHeadingIds(parsed.headings, page),
		headingPages: getHeadingPages(parsed.headings),
	};
}

function parseReleases(): ParsedReleases {
	const raw = fs.readFileSync(RELEASES_MDX_PATH, "utf8");
	const parsed = splitReleasesSource(raw);
	return {
		...parsed,
		pageCount: Math.max(1, Math.ceil(parsed.sections.length / RELEASES_PAGE_SIZE)),
	};
}

function splitReleasesSource(raw: string): Omit<ParsedReleases, "pageCount"> {
	const { content } = matter(raw);
	const frontmatter = raw.slice(0, raw.length - content.length);
	const lines = content.split("\n");
	const preambleLines: string[] = [];
	const sections: string[][] = [];
	let current: string[] | null = null;
	let inFence = false;

	for (const line of lines) {
		if (line.startsWith("```")) {
			inFence = !inFence;
		}

		if (!inFence && line.startsWith("## ")) {
			current = [line];
			sections.push(current);
			continue;
		}

		if (current) {
			current.push(line);
		} else {
			preambleLines.push(line);
		}
	}

	const preamble = preambleLines.join("\n").replace(/\n*$/, "\n\n");
	const sectionSources = sections.map((section, index) => {
		const text = section.join("\n").replace(/\n*$/, "");
		return index === sections.length - 1 ? `${text}\n` : `${text}\n\n`;
	});

	return {
		frontmatter,
		preamble,
		sections: sectionSources,
		headings: collectHeadings(content),
	};
}

function collectHeadings(markdown: string): ReleaseHeading[] {
	const tree = unified()
		.use(remarkParse)
		.use(remarkGfm)
		.use(remarkMdx)
		.parse(markdown) as unknown as MdNode;
	const slugger = new GithubSlugger();
	const headings: ReleaseHeading[] = [];

	visit(tree as never, "heading", (node: MdNode) => {
		const text = mdastToString(node as never)
			.replace(/\s+/g, " ")
			.trim();
		if (!text) return;
		headings.push({
			depth: node.depth ?? 0,
			text,
			id: slugger.slug(text),
		});
	});

	return headings;
}

function getPageHeadingIds(headings: ReleaseHeading[], page: number) {
	const start = (page - 1) * RELEASES_PAGE_SIZE;
	const end = start + RELEASES_PAGE_SIZE;
	const ids: string[] = [];
	let sectionIndex = -1;

	for (const heading of headings) {
		if (heading.depth === 2) {
			sectionIndex += 1;
		}

		if (sectionIndex < 0 || (sectionIndex >= start && sectionIndex < end)) {
			ids.push(heading.id);
		}
	}

	return ids;
}

function getHeadingPages(headings: ReleaseHeading[]) {
	const headingPages: Record<string, number> = {};
	let sectionIndex = -1;

	for (const heading of headings) {
		if (heading.depth === 2) {
			sectionIndex += 1;
		}

		const page = sectionIndex < 0 ? 1 : Math.floor(sectionIndex / RELEASES_PAGE_SIZE) + 1;

		// Keep the first occurrence so older duplicate ids still resolve the same
		// way they did on the unpaginated page.
		if (!(heading.id in headingPages)) {
			headingPages[heading.id] = page;
		}
	}

	return headingPages;
}
