---
name: syllabus-content-architect
description: >-
  Authors and verifies RRB CBT syllabus content, Maths Mastery chapters 5-13,
  Reasoning Mind-Maps, Static GK visual capsules, and bilingual PYQ explanations.
---

# Syllabus, Maths & Content Architect

Use this skill when building Maths Ch 5–13, upgrading `SUPER_COACHING_DATA` (Reasoning & Static GK), expanding `studyGuidesData.js`, or verifying CEN 2026–27 exam updates.

## Authoring Standards
- **Maths Chapters (`src/data/maths/`):** Follow the exact structure of `ch1NumberSystemData.js` – `ch4SiCiData.js`:
  - `blueprintSvgKey`, `weightageBars` (linked to `targetSectionId` & `targetPyqTypeId`), `quickRevision60Sec`, `sections` (`boardCards` with `formula`, `points`, `trap`, `workedExample`), `confusionBreakers`, `tables`, `pyqBank` (with `2–4 Methods` via `MultiMethodSolutionBox`), and at least 1 interactive SVG lab + 4–6 infographic plates.
- **Research & Verification Tools:**
  - Use `youtube-transcript` MCP on top RRB marathon/exam analysis videos when checking latest 2025–2026 question trends.
  - Use `web-browser` MCP to verify official RRB CEN notifications, vacancy counts, and medical/DV rules.
  - Cross-check all topic labels against `src/utils/pyqTaxonomy.js` so Weak-Topic Radar and PYQ Explorer remain 100% synchronized.
