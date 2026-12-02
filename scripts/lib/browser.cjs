/**
 * Shared browser + static-server setup for the QA scripts.
 *
 * Every script used to hardcode its own Chromium path (/usr/bin/chromium,
 * /opt/pw-browsers/chromium-1194/...), so each one broke on any machine where
 * that exact file did not exist. Playwright already knows where its browser
 * is; CHROMIUM_EXECUTABLE_PATH stays as an override for machines that need it.
 */
const { chromium } = require("playwright");
const { createServer } = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const DOCS = path.resolve(__dirname, "../../docs");

function launchBrowser(options) {
  const exe = process.env.CHROMIUM_EXECUTABLE_PATH;
  return chromium.launch(Object.assign({}, exe ? { executablePath: exe } : {}, options || {}));
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
};

/* Serves docs/ the way Pages does, on a free port. Resolves to
 * { server, base } where base ends in a slash. Honours QA_BASE_URL so a
 * script can still be pointed at an already-running or remote copy. */
function serveDocs() {
  if (process.env.QA_BASE_URL) {
    return Promise.resolve({ server: null, base: process.env.QA_BASE_URL });
  }
  return new Promise(resolve => {
    const server = createServer((req, res) => {
      const rel = decodeURIComponent((req.url || "/").split("?")[0]);
      const file = path.resolve(DOCS, "." + (rel === "/" ? "/index.html" : rel));
      if (!file.startsWith(DOCS) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); res.end(); return;
      }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, base: `http://127.0.0.1:${server.address().port}/` });
    });
  });
}

module.exports = { launchBrowser, serveDocs, DOCS };
