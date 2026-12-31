import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const manifestPath = join(here, "POSTS.json");

function fail(message: string): never {
  console.error(`Invalid POSTS.json: ${message}`);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(readFileSync(manifestPath, "utf8"));
} catch {
  fail("file is missing or is not valid JSON");
}

if (typeof data !== "object" || data === null || !("posts" in data)) {
  fail('expected an object shaped like {"posts": [...]}');
}

const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail("posts must be an array of 1 to 4 entries");
}

const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    fail(`not an X status URL: ${String(post)}`);
  }
  if (seen.has(post)) fail(`duplicate post: ${post}`);
  seen.add(post);
}

console.log(`Boost X posts (${posts.length}):`);
for (const post of posts) console.log(post);
