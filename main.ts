// Entry program for the make.fun X-boost bounty boost-x-daily-20261217-2000.
//
// The entry itself is four public X posts by @bangdemarwan12, each quoting a
// different @makefunai pool post. This program's only job is to check that
// POSTS.json is well formed and to copy it, byte for byte, into the output
// directory the harness hands us. It runs twice and must write the same bytes
// both times, so nothing here depends on the clock or the network.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const sourcePath = join(botDir, "POSTS.json");
const raw = readFileSync(sourcePath);

const parsed: unknown = JSON.parse(raw.toString("utf8"));
if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  throw new Error("POSTS.json must hold a JSON object");
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}

const postPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/(\d+)$/;
const seenIds = new Set<string>();
for (const post of posts) {
  const match = typeof post === "string" ? postPattern.exec(post) : null;
  if (match === null) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  // Each post answers a different pool post, so the list must not repeat one.
  if (seenIds.has(match[1])) {
    throw new Error(`post listed twice: ${post}`);
  }
  seenIds.add(match[1]);
}

mkdirSync(outputDir, { recursive: true });
const targetPath = join(outputDir, "POSTS.json");
writeFileSync(targetPath, raw);

// Read the copy back and insist it matches the source byte for byte, so a
// truncated or re-encoded write fails loudly instead of passing quietly.
const copied = readFileSync(targetPath);
if (!copied.equals(raw)) {
  throw new Error("copied POSTS.json differs from the source bytes");
}

console.log(
  `POSTS.json ok: ${posts.length} posts, ${raw.length} bytes, copy verified`,
);
