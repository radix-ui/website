import { getAllFrontmatter } from "@utils/mdx";
import { getMdxBySlug } from "@utils/mdx";
import { MdxContent } from "@components/mdx-content";
import { QuickNav } from "@components/quick-nav";
import { PrimitivesReleasesDoc } from "@components/primitives-releases-doc";
import { baseMetadata } from "@utils/metadata";
import type { Metadata } from "next";

interface PageProps {
	params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { slug } = await params;
	const { frontmatter } = await getMdxBySlug(DOCS_BASE, slug);
	return {
		...baseMetadata,
		title: `${frontmatter.metaTitle} – Radix Primitives`,
		description: frontmatter.metaDescription,
	};
}

export default async function OverviewDoc({ params }: PageProps) {
	const { slug } = await params;

	if (slug === "releases") {
		return <PrimitivesReleasesDoc page={1} />;
	}

	const { frontmatter, code } = await getMdxBySlug(DOCS_BASE, slug);

	return (
		<>
			<div data-search-lvl0 style={{ display: "none" }}>
				Overview
			</div>

			<MdxContent code={code} frontmatter={frontmatter} scope="primitives" />

			<QuickNav key={frontmatter.slug} />
		</>
	);
}

export const dynamicParams = false;

const DOCS_BASE = "primitives/docs/overview";

export function generateStaticParams() {
	const frontmatters = getAllFrontmatter(DOCS_BASE);
	return frontmatters.map((frontmatter) => ({
		slug: frontmatter.slug.replace(`${DOCS_BASE}/`, ""),
	}));
}
