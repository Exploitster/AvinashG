/* Makes sure the footer ratings have somewhere to live before the Worker is
 * deployed: finds (or creates) the "portfolio-feedback" KV namespace and
 * appends its binding to wrangler.toml for this CI run only.
 *
 * If the Cloudflare token cannot manage KV, it warns and deploys without the
 * binding: the assistant keeps working and /api/feedback answers 503 rather
 * than failing the whole deployment. */
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";

const TITLE = "portfolio-feedback";
const toml = new URL("../worker/wrangler.toml", import.meta.url);
const wrangler = new URL("../worker/node_modules/.bin/wrangler", import.meta.url).pathname;
const run = (...args) => execFileSync(wrangler, [...args, "--config", toml.pathname], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

if (/binding\s*=\s*"FEEDBACK"/.test(readFileSync(toml, "utf8"))) {
  console.log("FEEDBACK binding already present");
  process.exit(0);
}
try {
  let list = JSON.parse(run("kv", "namespace", "list"));
  let ns = list.find(n => n.title === TITLE || n.title.endsWith("-" + TITLE));
  if (!ns) {
    run("kv", "namespace", "create", TITLE);
    list = JSON.parse(run("kv", "namespace", "list"));
    ns = list.find(n => n.title === TITLE || n.title.endsWith("-" + TITLE));
  }
  if (!ns) throw new Error("namespace not found after create");
  appendFileSync(toml, `\n[[kv_namespaces]]\nbinding = "FEEDBACK"\nid = "${ns.id}"\n`);
  console.log(`FEEDBACK bound to KV namespace ${ns.title}`);
} catch (e) {
  console.warn("::warning::Could not set up the feedback store (" + (e.stderr || e.message).toString().split("\n")[0] +
    "). Ratings will answer 503 until the Cloudflare token can edit Workers KV.");
}
