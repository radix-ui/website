import NextLink from "next/link";
import type { Route as NextRoute } from "next";
import { Grid, Flex, Link, Text, VisuallyHidden } from "@radix-ui/themes";
import { getPrimitivesReleasesHref } from "@utils/releases-paths";
import styles from "./releases-pagination.module.css";

export function ReleasesPagination({ page, pageCount }: { page: number; pageCount: number }) {
	if (pageCount <= 1) {
		return null;
	}

	const newerHref = page > 1 ? getPrimitivesReleasesHref(page - 1) : null;
	const olderHref = page < pageCount ? getPrimitivesReleasesHref(page + 1) : null;

	return (
		<Grid
			mt="8"
			aria-label="Releases pagination"
			justify="between"
			align="center"
			gap="4"
			rows={{ initial: "2", sm: "1" }}
			columns={{ initial: "2", sm: "3" }}
			areas={{ initial: '"number number" "newer older"', sm: '"newer number older"' }}
			asChild
		>
			<nav aria-labelledby="releases-pagination" aria-describedby="releases-pagination-count">
				<VisuallyHidden id="releases-pagination" asChild>
					<h2>Pagination</h2>
				</VisuallyHidden>
				<Flex gridArea="number" justify={{ sm: "center" }}>
					<Text
						size="2"
						color="gray"
						highContrast
						className={styles.pageNumber}
						id="releases-pagination-count"
					>
						Page {page} of {pageCount}
					</Text>
				</Flex>
				<Flex gridArea="newer" justify="start">
					{newerHref ? (
						<Link asChild>
							<NextLink href={newerHref as NextRoute}>
								<Text size="2">Newer releases</Text>
							</NextLink>
						</Link>
					) : (
						<Text size="2" color="gray" style={{ userSelect: "none" }}>
							Newer releases
						</Text>
					)}
				</Flex>
				<Flex gridArea="older" justify="end">
					{olderHref ? (
						<Link asChild>
							<NextLink href={olderHref as NextRoute}>
								<Text size="2">Older releases</Text>
							</NextLink>
						</Link>
					) : (
						<Text size="2" color="gray" style={{ userSelect: "none" }}>
							Older releases
						</Text>
					)}
				</Flex>
			</nav>
		</Grid>
	);
}
