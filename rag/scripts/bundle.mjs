/**
 * The Worker as one self-contained script, with the given passages as its
 * index. What the dashboard is given, and what the tests run.
 */
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

export async function bundleWorker(chunks, options) {
  const index = {
    name: "index",
    setup(b) {
      b.onResolve({ filter: /index-data\.json$/ }, () => ({ path: "index", namespace: "index" }));
      b.onLoad({ filter: /.*/, namespace: "index" }, () => ({ contents: JSON.stringify(chunks), loader: "json" }));
    }
  };
  const result = await build({
    entryPoints: [fileURLToPath(new URL("../worker/src/worker.js", import.meta.url))],
    bundle: true, format: "esm", target: "es2022", charset: "utf8", write: false, plugins: [index], ...options
  });
  return result.outputFiles[0].text;
}
