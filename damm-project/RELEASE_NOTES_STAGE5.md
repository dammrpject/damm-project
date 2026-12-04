# Stage 5 — QA & Stabilization

Stage 5 adds deterministic, dependency-free unit tests for the shared game evaluators and fixes several correctness issues discovered during source review. See `QA_REPORT_STAGE5.md` for the test list and explicit limitations.

Run `npm test` or `npm run qa` to execute the seven Node.js tests. A complete React/Vite production build remains pending dependency installation and browser runtime verification.
