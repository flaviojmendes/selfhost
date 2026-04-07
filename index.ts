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
  IgResponseError,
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

async function loginToInstagram(
  username: string,
  password: string,
  isRetry = false
): Promise<IgApiClient> {
  const client = new IgApiClient();
  client.state.generateDevice(username);

  try {
    await client.account.login(username, password);
    process.stderr.write("Login successful.\n");
    return client;
  } catch (err) {
    if (err instanceof IgLoginBadPasswordError) {
      if (isRetry) {
        process.stderr.write(
          "Error: incorrect credentials on second attempt. Exiting.\n"
        );
        process.exit(1);
      }
      process.stderr.write("Wrong username or password. Please try again.\n");
      const creds = await promptCredentials();
      return loginToInstagram(creds.username, creds.password, true);
    }

    if (err instanceof IgLoginTwoFactorRequiredError) {
      const twoFactorIdentifier =
        (err as any).response.body.two_factor_info.two_factor_identifier;
      const code = await promptVerificationCode(
        "Two-factor code (SMS or authenticator app): "
      );
      await client.account.twoFactorLogin({
        username,
        verificationCode: code,
        twoFactorIdentifier,
        verificationMethod: "1",
        trustThisDevice: "0",
      });
      process.stderr.write("Login successful (2FA verified).\n");
      return client;
    }

    if (err instanceof IgCheckpointError) {
      process.stderr.write(
        "Instagram requires verification. Requesting code via SMS...\n"
      );
      await client.challenge.auto(true);
      const code = await promptVerificationCode(
        "Verification code from SMS: "
      );
      await client.challenge.sendSecurityCode(code);
      process.stderr.write("Login successful (challenge verified).\n");
      return client;
    }

    // Unknown error — propagate
    throw err;
  }
}

interface PostData {
  shortcode: string;
  position: number; // 1-based index in input file
  username: string;
  isVerified: boolean;
  mediaType: "photo" | "video" | "carousel";
  mediaUrl: string;
  caption: string;
  likes: number;
  comments: number;
  reshares: number;
  postedAt: Date;
  permalink: string;
  profilePicUrl: string;
}

function shortcodeToMediaId(shortcode: string): string {
  const ALPHABET =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  let n = BigInt(0);
  for (const char of shortcode) {
    const idx = ALPHABET.indexOf(char);
    if (idx === -1) throw new Error(`Invalid shortcode character: ${char}`);
    n = n * BigInt(64) + BigInt(idx);
  }
  return n.toString();
}

async function fetchPost(
  client: IgApiClient,
  shortcode: string,
  position: number
): Promise<PostData | null> {
  const mediaId = shortcodeToMediaId(shortcode);
  const info = await client.media.info(mediaId);
  const item = info.items[0];

  if (!item) return null;

  // Determine media type and URL (per D-06: carousel -> first item only)
  let mediaType: PostData["mediaType"];
  let mediaUrl: string;

  if (item.media_type === 8) {
    mediaType = "carousel";
    const first = (item as any).carousel_media?.[0];
    mediaUrl = first?.image_versions2?.candidates?.[0]?.url ?? "";
  } else if (item.media_type === 2) {
    mediaType = "video";
    mediaUrl = (item as any).video_versions?.[0]?.url ?? "";
  } else {
    mediaType = "photo";
    mediaUrl = (item as any).image_versions2?.candidates?.[0]?.url ?? "";
  }

  return {
    shortcode,
    position,
    username: item.user?.username ?? "",
    isVerified: item.user?.is_verified ?? false,
    mediaType,
    mediaUrl,
    caption: (item as any).caption?.text ?? "",
    likes: item.like_count ?? 0,
    comments: item.comment_count ?? 0,
    reshares: (item as any).reshare_count ?? 0,
    postedAt: new Date(item.taken_at * 1000),
    permalink: `https://www.instagram.com/p/${shortcode}/`,
    profilePicUrl: item.user?.profile_pic_url ?? "",
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeCsvField(value: string): string {
  if (value.includes('"') || value.includes(',') || value.includes('\n') || value.includes('\r')) {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
}

function postsToCsv(posts: PostData[]): string {
  const CSV_HEADER = "Code,Position,Username,Is Verified,Media Type,Media URL,Caption,Likes,Comments,Reshares,Posted Date,Permalink,User Profile Picture";
  let csv = CSV_HEADER + "\n";

  for (const post of posts) {
    const fields = [
      post.shortcode,
      String(post.position),
      post.username,
      String(post.isVerified),
      post.mediaType,
      post.mediaUrl,
      post.caption,
      String(post.likes),
      String(post.comments),
      String(post.reshares),
      post.postedAt.toISOString(),
      post.permalink,
      post.profilePicUrl,
    ].map(escapeCsvField);
    csv += fields.join(",") + "\n";
  }

  return csv;
}

async function fetchAllPosts(
  client: IgApiClient,
  shortcodes: string[]
): Promise<PostData[]> {
  const results: PostData[] = [];
  const total = shortcodes.length;

  for (let i = 0; i < shortcodes.length; i++) {
    const shortcode = shortcodes[i];
    const position = i + 1;

    process.stderr.write(`Fetching ${position}/${total}...\n`);

    try {
      const post = await fetchPost(client, shortcode, position);
      if (post) {
        results.push(post);
      } else {
        process.stderr.write(
          `Warning: no data returned for shortcode ${shortcode}, skipping.\n`
        );
      }
    } catch (err) {
      // Rate limit handling (D-09): pause 60s then retry once; stop if it fails again
      if (err instanceof IgResponseError && err.response.statusCode === 429) {
        process.stderr.write(
          `Rate limited. Pausing 60 seconds before retrying ${shortcode}...\n`
        );
        await sleep(60_000);
        try {
          const post = await fetchPost(client, shortcode, position);
          if (post) {
            results.push(post);
          }
        } catch (retryErr) {
          process.stderr.write(
            `Error: rate limit persists after pause. Stopping fetch early.\n` +
              `Collected ${results.length} of ${total} posts.\n`
          );
          return results;
        }
      } else {
        // Any other error: skip and warn (D-08: no retry on other failures)
        const message = err instanceof Error ? err.message : String(err);
        process.stderr.write(
          `Warning: failed to fetch ${shortcode}: ${message}\n`
        );
      }
    }

    // Apply random 3-5 second delay between fetches (D-04), skip after last item
    if (i < shortcodes.length - 1) {
      const delayMs = Math.floor(Math.random() * 2000) + 3000; // 3000-4999ms
      await sleep(delayMs);
    }
  }

  return results;
}

async function main(): Promise<void> {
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

  if (shortcodes.length === 0) {
    process.stderr.write("No valid shortcodes found in input file.\n");
    process.exit(0);
  }

  // Prompt for credentials and authenticate (AUTH-01, AUTH-02)
  const creds = await promptCredentials();
  const client = await loginToInstagram(creds.username, creds.password);

  // Fetch post data for each shortcode (FETCH-01, FETCH-02, FETCH-03)
  const posts = await fetchAllPosts(client, shortcodes);

  // Generate and output CSV (OUT-01, OUT-02)
  const csv = postsToCsv(posts);
  process.stdout.write(csv);

  // Summary to stderr (per D-08: warn if all posts failed)
  if (posts.length === 0) {
    process.stderr.write(
      `Warning: all posts failed to fetch. CSV contains header row only.\n`
    );
  }
  process.stderr.write(
    `Done. Fetched ${posts.length}/${shortcodes.length} post(s).\n`
  );
}

main().catch((err) => {
  process.stderr.write(`Fatal error: ${err.message ?? String(err)}\n`);
  process.exit(1);
});
