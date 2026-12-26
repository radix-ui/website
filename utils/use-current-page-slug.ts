import { usePathname } from "next/navigation";
import { normalizePrimitivesDocsSlug } from "@utils/releases-paths";

export function useCurrentPageSlug() {
	const pathname = usePathname();
	return normalizePrimitivesDocsSlug(pathname?.substring(1) ?? "");
}
