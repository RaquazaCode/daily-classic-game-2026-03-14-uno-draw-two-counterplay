# Plan: 2026-03-14 UNO Draw-Two Counterplay

1. Scaffold isolated daily game folder with required artifacts and pnpm workflow.
2. Implement deterministic game-core with draw-two counterplay, scoring, pause/reset, and restart flow.
3. Add browser shell and hooks (`advanceTime`, `render_game_to_text`, debug helpers) for scripted verification.
4. Add unit tests and Playwright capture proof with web_game_playwright_client action-schema JSON outputs.
5. Validate install/test/build/capture, then publish via git/GitHub PR merge and Vercel deploy.
6. Update automation state/catalog/queue/report/index and reconciliation counts.
