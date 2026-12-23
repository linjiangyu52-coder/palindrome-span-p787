// Twin-hash binary search for the longest palindromic substring.
//
// Approach, deliberately different from the usual centre-expansion:
//   1. Build two independent 32-bit polynomial rolling hashes of the line,
//      one reading left-to-right and one reading right-to-left. All
//      arithmetic uses Math.imul, so every product is exact modulo 2^32
//      and no floating-point rounding can creep in.
//   2. A substring equals its own reversal exactly when its forward hash
//      matches the hash of the mirrored slice of the reversed line, under
//      both bases. Any hash hit is then verified byte by byte, so the
//      answer never depends on hash luck.
//   3. Palindromic lengths of one parity are downward closed (trim the
//      matching outer pair), so the best odd length and the best even
//      length are each found by binary search over that parity. Each
//      probe scans candidate starts once: O(n log n) time, O(n) memory.
//
// Characters are bytes and are compared exactly: case, spaces and
// punctuation all count, an empty line answers 0.

import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

const BASE_A = 131;
const BASE_B = 137;

interface HashedLine {
  bytes: Uint8Array;
  n: number;
  fwdA: Int32Array;
  fwdB: Int32Array;
  revA: Int32Array;
  revB: Int32Array;
  powA: Int32Array;
  powB: Int32Array;
}

function prefixHash(bytes: Uint8Array, base: number): Int32Array {
  const pref = new Int32Array(bytes.length + 1);
  for (let i = 0; i < bytes.length; i++) {
    pref[i + 1] = (Math.imul(pref[i], base) + bytes[i] + 1) | 0;
  }
  return pref;
}

function powerTable(n: number, base: number): Int32Array {
  const pow = new Int32Array(n + 1);
  pow[0] = 1;
  for (let i = 1; i <= n; i++) pow[i] = Math.imul(pow[i - 1], base);
  return pow;
}

function sliceHash(pref: Int32Array, pow: Int32Array, start: number, len: number): number {
  return (pref[start + len] - Math.imul(pref[start], pow[len])) | 0;
}

function buildLine(bytes: Uint8Array): HashedLine {
  const reversed = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    reversed[i] = bytes[bytes.length - 1 - i];
  }
  return {
    bytes,
    n: bytes.length,
    fwdA: prefixHash(bytes, BASE_A),
    fwdB: prefixHash(bytes, BASE_B),
    revA: prefixHash(reversed, BASE_A),
    revB: prefixHash(reversed, BASE_B),
    powA: powerTable(bytes.length, BASE_A),
    powB: powerTable(bytes.length, BASE_B),
  };
}

function isPalindromeAt(line: HashedLine, start: number, len: number): boolean {
  const mirrorStart = line.n - start - len;
  if (sliceHash(line.fwdA, line.powA, start, len) !== sliceHash(line.revA, line.powA, mirrorStart, len)) {
    return false;
  }
  if (sliceHash(line.fwdB, line.powB, start, len) !== sliceHash(line.revB, line.powB, mirrorStart, len)) {
    return false;
  }
  // Hashes agree; confirm directly so a collision can never inflate an answer.
  for (let i = 0; i < (len >> 1); i++) {
    if (line.bytes[start + i] !== line.bytes[start + len - 1 - i]) return false;
  }
  return true;
}

function hasPalindromeOfLength(line: HashedLine, len: number): boolean {
  if (len <= 1) return line.n >= len;
  for (let start = 0; start + len <= line.n; start++) {
    if (isPalindromeAt(line, start, len)) return true;
  }
  return false;
}

function bestOfParity(line: HashedLine, parity: number): number {
  let lo = parity; // 0 for even, 1 for odd; both always achievable when <= n
  let hi = line.n % 2 === parity ? line.n : line.n - 1;
  if (hi < lo) return 0;
  while (lo < hi) {
    let mid = lo + Math.ceil((hi - lo) / 2);
    if (mid % 2 !== parity) mid += 1;
    if (mid > hi) mid -= 2;
    if (hasPalindromeOfLength(line, mid)) {
      lo = mid;
    } else {
      hi = mid - 2;
    }
  }
  return lo;
}

export function longestPalindromeLength(bytes: Uint8Array): number {
  if (bytes.length === 0) return 0;
  const line = buildLine(bytes);
  const odd = bestOfParity(line, 1);
  const even = bestOfParity(line, 0);
  return odd > even ? odd : even;
}

export function solveBuffer(data: Buffer): string {
  const lines: Buffer[] = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 0x0a) {
      // LF ends a line; a CR before it stays part of the line, as bytes count.
      lines.push(data.subarray(start, i));
      start = i + 1;
    }
  }
  // A trailing LF leaves nothing after it: that empty piece is not a line.
  // Text after the final LF (no terminator) still is one last line.
  if (start < data.length) lines.push(data.subarray(start));
  if (lines.length === 0) return "";
  return lines.map((line) => String(longestPalindromeLength(line))).join("\n") + "\n";
}

function main(): void {
  const inputDir = process.env.PAL_INPUT_DIR ?? "/input";
  const outputDir = process.env.PAL_OUTPUT_DIR ?? "/output";
  if (existsSync(inputDir)) {
    const files = readdirSync(inputDir).filter((name) => name.endsWith(".in")).sort();
    mkdirSync(outputDir, { recursive: true });
    for (const file of files) {
      const data = readFileSync(`${inputDir}/${file}`);
      writeFileSync(`${outputDir}/${file.slice(0, -".in".length)}.out`, solveBuffer(data));
    }
    return;
  }
  process.stdout.write(solveBuffer(readFileSync(0)));
}

main();
