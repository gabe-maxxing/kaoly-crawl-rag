const { gunzipSync } = require("node:zlib");
const data = JSON.parse(gunzipSync(Buffer.from("__PACKED_RELEASES__", "base64")));
const snapshots = data.releases;

function chooseRelease(now) {
  let selected = snapshots[0];
  for (const release of snapshots.slice(1)) {
    if (Date.parse(release.from) <= now) selected = release;
  }
  return selected;
}

function safePath(requestUrl) {
  const request = new URL(requestUrl, "https://kaoly.corvus.gent");
  const route = request.pathname === "/api/serve" || request.searchParams.has("__kaoly_path")
    ? "/" + (request.searchParams.get("__kaoly_path") || "").replace(/^\/+/, "")
    : request.pathname;
  try {
    return decodeURIComponent(route);
  } catch {
    return "";
  }
}

function handle(req, res) {
  const method = req.method || "GET";
  if (method !== "GET" && method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.statusCode = 405;
    return res.end();
  }
  const route = safePath(req.url);
  const release = chooseRelease(Date.now());
  const file = Object.hasOwn(release.paths, route) ? release.paths[route] : undefined;
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (!file) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end(method === "HEAD" ? undefined : "Page not found.");
  }
  if (file.redirect) {
    res.statusCode = 307;
    res.setHeader("Location", file.redirect);
    return res.end();
  }
  res.setHeader("Content-Type", file.type);
  res.setHeader("Content-Length", String(file.size));
  if (method === "HEAD") return res.end();
  return res.end(Buffer.from(data.blobs[file.id], "base64"));
}

module.exports = handle;
module.exports.chooseRelease = chooseRelease;
