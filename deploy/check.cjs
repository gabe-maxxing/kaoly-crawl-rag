const assert = require("node:assert/strict");
const path = require("node:path");

if (process.argv.length !== 3) throw new Error("Usage: node deploy/check.cjs /absolute/package");
const root = path.resolve(process.argv[2]);
process.chdir(root);
const handle = require(path.join(root, "api/serve.js"));
const eveningArmed = Object.hasOwn(handle.chooseRelease(Date.UTC(2027, 0, 1)).paths, "/en/reuse-the-index/");
const cases = [
  ["2026-12-14T07:59:59Z", false, false],
  ["2026-12-14T08:00:00Z", true, false],
  ["2026-12-14T17:59:59Z", true, false],
  ["2026-12-14T18:00:00Z", true, eveningArmed],
];

function request(url, method = "GET") {
  let response = { statusCode: 200, headers: {}, data: null };
  response.setHeader = (key, value) => (response.headers[key] = value);
  response.end = (data) => (response.data = data);
  handle({ url, method }, response);
  return response;
}
for (const [timestamp, morning, evening] of cases) {
  Date.now = () => Date.parse(timestamp);
  for (const language of ["en", "fr"]) {
    const home = request("/" + language + "/").data.toString();
    for (const [slug, ready] of [["from-crawl-to-answer", morning], ["reuse-the-index", evening]]) {
      const prefix = "/" + language + "/" + slug;
      for (const suffix of ["", "/", "/index.html"]) {
        assert.equal(request(prefix + suffix).statusCode, ready ? 200 : 404, timestamp + prefix);
      }
      assert.equal(home.includes(slug), ready);
    }
  }
  assert.equal(request("/journal-assets/results.json").statusCode, evening ? 200 : 404);
  for (const media of ["Kaoly-RAG-FR.png", "Kaoly-RAG-EN-FR.gif", "Kaoly-RAG-EN-FR.mp4"]) {
    const response = request("/journal-assets/" + media);
    assert.equal(response.statusCode, morning ? 307 : 404);
    if (morning) assert.ok(response.headers.Location.endsWith("/" + media));
  }
  assert.equal(request("/private/releases.json").statusCode, 404);
  const wrapped = request("/api/serve?__kaoly_path=fr%2F");
  assert.equal(wrapped.statusCode, 200);
  assert.match(wrapped.data.toString(), /lang="fr"/);
  assert.equal(request("/en/?as-of=2028-01-01").data.toString().includes("reuse-the-index"), evening);
  assert.equal(request("/", "HEAD").data, undefined);
  assert.equal(request("/", "POST").statusCode, 405);
}
console.log("Scheduled content, index links, raw assets, direct HTML, methods, and private paths verified.");
