import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile("out/index.html", "utf8");
const assets = new Set(Array.from(
  html.matchAll(/(?:src|href)="(\/_next\/static\/[^"?]+\.(?:js|css))"/g),
  match => match[1],
));
assert.ok([...assets].some(path => path.endsWith(".js")), "Missing Next.js scripts");
assert.ok([...assets].some(path => path.endsWith(".css")), "Missing stylesheets");

const files = ["/", "/Ron_Quah_Tech_Resume.pdf", "/index.txt", ...assets];
const origin = process.argv[2];
for (const path of files) {
  const expected = await readFile(path === "/" ? "out/index.html" : "out" + path);
  assert.ok(expected.length, `Empty export file: ${path}`);
  if (origin) {
    const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, `Failed to load ${path}`);
    assert.ok(expected.equals(Buffer.from(await response.arrayBuffer())), `Unexpected content at ${path}`);
  }
}
console.log(`Verified ${files.length} files in ${origin || "out/"}`);
