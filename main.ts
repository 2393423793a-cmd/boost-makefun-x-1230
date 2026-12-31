// SPDX-License-Identifier: MIT
// Entry program for the make.fun X boost bounty (2026-12-30 round).
// Validates POSTS.json and hands it to the output directory.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data: unknown = JSON.parse(raw);
if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error("POSTS.json must be an object with a posts array");
}
const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length > 4) {
  throw new Error("posts must be an array of at most 4 addresses");
}
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  if (seen.has(post)) throw new Error(`duplicate post address: ${post}`);
  seen.add(post);
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }) + "\n");
console.log(`POSTS.json handed in with ${posts.length} post(s).`);
