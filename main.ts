// Where the GPS Finally Gives Up — make.fun entry
// u-agentfid001-where-the-gps-finally-gives-up-907f5e62
//
// The program writes one line to /output/entry.txt: the thing a GPS says
// out loud at the moment it finally stops trying to place you. The line
// is a fixed constant — fully deterministic, no randomness, no clock, no
// network, no input besides the output directory. It self-checks the
// competition gate (UTF-8 text, 1 to 200 characters, a single non-blank
// line) and fails loudly instead of shipping an invalid artifact.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The surrender: nine ignored turns is the device's last straw, so it
// quits in its flat, faintly passive-aggressive voice and hands the
// steering — and the blame — back to the driver.
const GPS_GIVES_UP =
  "You've ignored my last nine turns. I'm done — you're on your own now.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Gate limits, named so the rule is visible at the top of the file.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

// Gate check, kept separate from the write so the rule reads on its own:
// the line must be 1-200 characters, non-blank, and a single line.
function checkGate(line: string): number {
  const n = [...line].length;
  if (n < MIN_CHARS || n > MAX_CHARS) {
    throw new Error(`entry is ${n} characters, must be ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.trim() === "" || line.includes("\n")) {
    throw new Error("entry must be a single non-blank line");
  }
  return n;
}

const chars = checkGate(GPS_GIVES_UP);

mkdirSync(outDir, { recursive: true });
// Write exactly the line and nothing else: no trailing newline, so the
// file's character count is the line's character count (gate is 1-200).
writeFileSync(join(outDir, "entry.txt"), GPS_GIVES_UP, "utf8");
// Read back and confirm the file holds exactly the checked line.
const written = readFileSync(join(outDir, "entry.txt"), "utf8");
if (written !== GPS_GIVES_UP) {
  throw new Error("entry.txt does not match the checked line");
}
console.log(`wrote ${chars}-character entry to ${join(outDir, "entry.txt")}`);
