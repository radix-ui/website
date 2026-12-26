import { Buffer } from "node:buffer";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Node 26 raised Buffer.poolSize to 64 KiB. Next.js 16 still enqueues pooled
// Buffers into byte streams during `next dev`, and those ArrayBuffers are not
// detachable, so docs pages 500 with "ArrayBuffer is not detachable". Keep the
// Node 24 pool size in development until Next copies chunks before enqueue.
if (process.env.NODE_ENV === "development" && Buffer.poolSize > 8192) {
	Buffer.poolSize = 8192;
}

// Build context. Workers Builds injects WORKERS_CI_BRANCH; any branch other
// than the production branch is a preview build. NEXT_PUBLIC_SITE_ENV=preview
// forces preview mode for manual builds, and `next dev` is never production.
// Preview builds opt out of analytics and search indexing (see utils/), so a
// workers.dev preview can never report into or be indexed as the live site.
const productionBranch = "main";
const ciBranch = process.env.WORKERS_CI_BRANCH;
const isPreview =
	process.env.NODE_ENV !== "production" ||
	process.env.NEXT_PUBLIC_SITE_ENV === "preview" ||
	(ciBranch !== undefined && ciBranch !== productionBranch);

const config = {
	// Static export served from Cloudflare Workers static assets (see
	// wrangler.jsonc). Redirects live in worker/redirects.ts and response
	// headers in public/_headers; `redirects()`/`rewrites()`/`headers()` here
	// would be ignored by the export.
	output: "export",

	env: {
		// Inlined into both bundles; the only environment gate the app reads.
		SITE_ENV: isPreview ? "preview" : "production",
	},

	typedRoutes: true,
	// Pin the workspace root so Next doesn't infer it from a parent lockfile.
	turbopack: {
		root: __dirname,
	},

	// Keep these out of the server bundle. They rely on dynamic/optional
	// imports (e.g. mdx-bundler's esbuild) that the bundler can't statically
	// resolve and that should be required at runtime.
	serverExternalPackages: ["mdx-bundler"],
};

export default config;
