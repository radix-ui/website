"use client";

import * as React from "react";
import { getPrimitivesReleasesHref } from "@utils/releases-paths";

export function ReleasesHashRedirect({
	headingPages,
	currentPage,
}: {
	headingPages: Record<string, number>;
	currentPage: number;
}) {
	React.useEffect(() => {
		const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
		if (!hash || document.getElementById(hash)) {
			return;
		}

		const page = headingPages[hash];
		if (!page || page === currentPage) {
			return;
		}

		window.location.replace(`${getPrimitivesReleasesHref(page)}#${hash}`);
	}, [headingPages, currentPage]);

	return null;
}
