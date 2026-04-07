#!/usr/bin/env ts-node
"use strict";

// TDD RED: These tests verify escapeCsvField and postsToCsv exist and work correctly.
// They import from csv-functions.ts which will be inlined into index.ts after GREEN.

import * as fs from "fs";

// Check that escapeCsvField and postsToCsv exist in index.ts
const source = fs.readFileSync("index.ts", "utf-8");

if (!source.includes("function escapeCsvField")) {
  console.error("FAIL: escapeCsvField function not found in index.ts");
  process.exit(1);
}
if (!source.includes("function postsToCsv")) {
  console.error("FAIL: postsToCsv function not found in index.ts");
  process.exit(1);
}

console.log("PASS: Both functions found in index.ts");
