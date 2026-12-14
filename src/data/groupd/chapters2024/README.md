# Group D 2024 chapter-wise pooled files

Drop one pre-generated JSON per chapter test here, e.g.
`maths-time-and-work.json`, `science-physics-light.json`,
`reasoning-coding-decoding.json`, `ga-awards-and-sports.json`.

- Bare array of questions (same schema as `../rrbGroupD2025_shift<n>.json`,
  plus `chapter` on every question), single section per file.
- Optional `manifest.json`: `[{ "file": "maths-time-and-work.json",
  "chapter": "Time and Work", "chapterHi": "समय और कार्य",
  "section": "Mathematics" }]` to control display names; otherwise
  chapter/section are derived from the questions.
- Then run `node scripts/generateGroupD2024Metadata.mjs` from the repo root.
  Chapter sets are Pass Pro; do not name files with an exact `s1`/`shift1`
  pattern (the generator rejects those ids).
