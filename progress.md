Original prompt: Automation nightly classic game run for 2026-03-14 with a brand-new folder/repo and full publish/deploy metadata updates.

## Progress
- Scaffolded new daily game folder and required files.
- Implemented UNO draw-two counterplay MVP with deterministic hooks.
- Added tests and Playwright capture script with standard action payload keys.
- Completed local verification: `pnpm install`, `pnpm test`, `pnpm build`, `pnpm capture`.

## TODO
- Initialize git, create repo, push branches, open+merge PR.
- Run Vercel reconcile/build/deploy and update automation records.
