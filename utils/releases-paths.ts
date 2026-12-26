export const RELEASES_PAGE_SIZE = 10;
export const PRIMITIVES_RELEASES_SLUG = "primitives/docs/overview/releases";
export const PRIMITIVES_RELEASES_PATH = `/${PRIMITIVES_RELEASES_SLUG}`;

export function getPrimitivesReleasesHref(page: number) {
	return page <= 1 ? PRIMITIVES_RELEASES_PATH : `${PRIMITIVES_RELEASES_PATH}/${page}`;
}

export function normalizePrimitivesDocsSlug(slug: string) {
	return slug.replace(/^(primitives\/docs\/overview\/releases)\/\d+$/, "$1");
}
