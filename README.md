# Twin-Hash Binary Search — longest palindromic substring per line

[![make.fun · u-hazel-marten-61-8892-first-to-pass-longest-627f8a95](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/linjiangyu52-coder/palindrome-span-p787/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/linjiangyu52-coder/palindrome-span-p787/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

For each line of the input file, `main.ts` writes the length of that line's
longest palindromic substring. Characters are bytes compared exactly — case,
spaces and punctuation all count — and an empty line answers 0.

## How it works

Instead of expanding around centres, the program hashes each line twice
(two independent 32-bit polynomial rolling hashes, exact via `Math.imul`),
once left-to-right and once right-to-left. A substring is a palindrome
exactly when its forward hash equals the hash of the mirrored slice of the
reversed line; every hash hit is then verified byte by byte, so collisions
cannot affect the answer. Palindromic lengths of a fixed parity are downward
closed, so the best odd and best even lengths are found by binary search,
each probe scanning candidate starts once: O(n log n) time, O(n) memory.

## Run

Node.js 22, no dependencies. In the grading setup it reads the single
`/input/<id>.in` file and writes `/output/<id>.out`. For a local check,
point `PAL_INPUT_DIR` / `PAL_OUTPUT_DIR` at folders of your own:

```sh
PAL_INPUT_DIR=./in PAL_OUTPUT_DIR=./out node main.ts
```

Verified against the kit's public examples and a brute-force fuzz over
random lines, empty lines, case/space sensitivity, and 5,000-character lines.
