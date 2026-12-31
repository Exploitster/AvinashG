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
const zlib = require("node:zlib");

const DOCS = path.resolve(__dirname, "../../docs");

function launchBrowser(options) {
  const exe = process.env.CHROMIUM_EXECUTABLE_PATH;
  return chromium.launch(Object.assign({}, exe ? { executablePath: exe } : {}, options || {}));
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".vtt": "text/vtt; charset=utf-8",
  ".glb": "model/gltf-binary",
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
      const type = TYPES[path.extname(file)] || "application/octet-stream";
      const size = fs.statSync(file).size;
      /* Byte ranges, as every static host serves them: a browser seeks
         inside a video by asking for a range, and without one it cannot. */
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
      if (range && (range[1] || range[2])) {
        const start = range[1] ? +range[1] : Math.max(0, size - +range[2]);
        const end = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1;
        if (start > end || start >= size) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); res.end(); return; }
        res.writeHead(206, { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Length": end - start + 1, "Content-Range": `bytes ${start}-${end}/${size}` });
        fs.createReadStream(file, { start, end }).pipe(res);
        return;
      }
      // text is sent compressed, as the real host sends it, so size and
      // speed checks measure what visitors download
      if (/^text\//.test(type) && /\bgzip\b/.test(req.headers["accept-encoding"] || "")) {
        const body = zlib.gzipSync(fs.readFileSync(file));
        res.writeHead(200, { "Content-Type": type, "Content-Encoding": "gzip", "Content-Length": body.length, Vary: "Accept-Encoding" });
        res.end(body);
        return;
      }
      res.writeHead(200, { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Length": size });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, base: `http://127.0.0.1:${server.address().port}/` });
    });
  });
}

module.exports = { launchBrowser, serveDocs, DOCS };
