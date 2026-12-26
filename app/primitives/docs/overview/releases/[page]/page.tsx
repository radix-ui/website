import { notFound } from "next/navigation";
import { getMdxBySlug } from "@utils/mdx";
import { PrimitivesReleasesDoc } from "@components/primitives-releases-doc";
import { getPrimitivesReleasesPageCount } from "@utils/releases";
import { baseMetadata } from "@utils/metadata";
import type { Metadata } from "next";

interface PageProps {
	params: Promise<{ page: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { page } = await params;
	const { frontmatter } = await getMdxBySlug(DOCS_BASE, "releases");
	return {
		...baseMetadata,
		title: `${frontmatter.metaTitle} (page ${page}) – Radix Primitives`,
		description: frontmatter.metaDescription,
	};
}

export default async function ReleasesPage({ params }: PageProps) {
	const { page: pageParam } = await params;
	const page = Number(pageParam);
	const pageCount = getPrimitivesReleasesPageCount();

	if (!Number.isInteger(page) || page < 2 || page > pageCount) {
		notFound();
	}

	return <PrimitivesReleasesDoc page={page} />;
}

export const dynamicParams = false;

const DOCS_BASE = "primitives/docs/overview";

export function generateStaticParams() {
	const pageCount = getPrimitivesReleasesPageCount();
	return Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => ({
		page: String(index + 2),
	}));
}
