import { getMdxFromSource } from "@utils/mdx";
import { getPrimitivesReleasesPage, PRIMITIVES_RELEASES_SLUG } from "@utils/releases";
import { MdxContent } from "@components/mdx-content";
import { ReleasesHashRedirect } from "@components/releases-hash-redirect";
import { ReleasesPagination } from "@components/releases-pagination";
import { Separator } from "@radix-ui/themes";

export async function PrimitivesReleasesDoc({ page }: { page: number }) {
	const releasesPage = getPrimitivesReleasesPage(page);
	const { frontmatter, code } = await getMdxFromSource(
		releasesPage.source,
		PRIMITIVES_RELEASES_SLUG,
		releasesPage.headingIds.join("\0"),
	);

	return (
		<>
			<div data-search-lvl0 style={{ display: "none" }}>
				Overview
			</div>

			<ReleasesHashRedirect
				headingPages={releasesPage.headingPages}
				currentPage={releasesPage.page}
			/>

			<MdxContent code={code} frontmatter={frontmatter} scope="primitives" />

			<Separator mt="8" size="4" />

			<ReleasesPagination page={releasesPage.page} pageCount={releasesPage.pageCount} />
		</>
	);
}
