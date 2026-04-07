#!/usr/bin/env ts-node
"use strict";

import * as fs from "fs";
import * as path from "path";
import * as readline from "readline";
import {
  IgApiClient,
  IgLoginBadPasswordError,
  IgLoginTwoFactorRequiredError,
  IgCheckpointError,
} from "instagram-private-api";

// Instagram URL patterns to extract shortcode from (per D-09):
// - instagram.com/p/CODE
// - instagram.com/reel/CODE
// - With or without www
// - With or without trailing slash
// - With or without query parameters (?utm_source=..., etc.)
const INSTAGRAM_URL_REGEX =
  /(?:https?:\/\/)?(?:www\.)?instagram\.com\/(?:p|reel)\/([A-Za-z0-9_-]+)\/?(?:\?.*)?$/;

// A bare shortcode: alphanumeric only, 6-15 chars (Instagram's format).
// Instagram shortcodes are Base64URL-encoded media IDs that look like random alphanumeric
// strings (e.g., "CqR3zSNjFgA", "ABC123def45"). We intentionally exclude hyphens and
// underscores from bare shortcode matching to avoid false positives on natural language
// strings like "not-valid-line" or "not_this_one". Lines with hyphens/underscores that
// are not full Instagram URLs will produce a stderr warning.
const SHORTCODE_REGEX = /^[A-Za-z0-9]{6,15}$/;

function extractShortcode(line: string): string | null {
  const trimmed = line.trim();

  // Skip blank/whitespace-only lines silently (per D-08)
  if (trimmed.length === 0) {
    return null;
  }

  // Try to match as a full Instagram URL (per D-09)
  const urlMatch = trimmed.match(INSTAGRAM_URL_REGEX);
  if (urlMatch) {
    return urlMatch[1];
  }

  // Try to match as a bare shortcode (per D-10)
  if (SHORTCODE_REGEX.test(trimmed)) {
    return trimmed;
  }

  // Neither — skip with warning (per D-10)
  process.stderr.write(`Warning: skipping unrecognized line: ${trimmed}\n`);
  return null;
}

async function promptCredentials(): Promise<{
  username: string;
  password: string;
}> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stderr,
  });

  const question = (prompt: string): Promise<string> =>
    new Promise((resolve) => rl.question(prompt, resolve));

  const username = await question("Instagram username: ");

  // Close readline before entering raw mode for hidden password input
  rl.close();

  const password = await new Promise<string>((resolve) => {
    process.stderr.write("Instagram password: ");
    let answer = "";
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding("utf8");
    const handler = (char: string) => {
      if (char === "\n" || char === "\r" || char === "\u0003") {
        if (char === "\u0003") process.exit(1); // Ctrl+C
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdin.removeListener("data", handler);
        process.stderr.write("\n");
        resolve(answer);
      } else if (char === "\u007F") {
        // Backspace
        if (answer.length > 0) {
          answer = answer.slice(0, -1);
        }
      } else {
        answer += char;
      }
    };
    process.stdin.on("data", handler);
  });

  return { username: username.trim(), password };
}

async function promptVerificationCode(prompt: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stderr,
  });
  const code = await new Promise<string>((resolve) =>
    rl.question(prompt, resolve)
  );
  rl.close();
  return code.trim();
}

function main(): void {
  const args = process.argv.slice(2);

  // No arguments → print usage and exit 0 (per D-06)
  if (args.length === 0) {
    process.stdout.write("Usage: ig-fetch <input-file>\n");
    process.exit(0);
  }

  const inputFile = args[0];

  // Non-existent file → stderr + exit code 1 (per D-07)
  if (!fs.existsSync(inputFile)) {
    process.stderr.write(`File not found: ${inputFile}\n`);
    process.exit(1);
  }

  const content = fs.readFileSync(inputFile, "utf-8");
  const lines = content.split("\n");

  const shortcodes: string[] = [];

  for (const line of lines) {
    const shortcode = extractShortcode(line);
    if (shortcode !== null) {
      shortcodes.push(shortcode);
    }
  }

  // Output one shortcode per line to stdout
  for (const code of shortcodes) {
    process.stdout.write(code + "\n");
  }
}

main();
