# daily-classic-game-2026-03-14-uno-draw-two-counterplay

<div align="center">
  <p><strong>Classic UNO-inspired duel with deterministic draw-two counter stacking.</strong></p>
  <p>Outplay the CPU by chaining +2 counters, forcing larger penalties, and timing safe card dumps.</p>
</div>

<div align="center">
  <h3>Media</h3>
  <img src="./artifacts/playwright/uno-start.png" alt="Opening board" width="78%" />
</div>

## Quick Start
- `pnpm install`
- `pnpm dev`
- Open `http://127.0.0.1:4173/index.html`

## How To Play
- Press `Enter` to start.
- Click a card in your hand to play if it matches color/value (or is a legal `+2` response).
- Press `Space` to draw a card, or to accept stacked draw penalties.
- Press `P` to pause/resume.
- Press `R` to reset to a fresh deterministic round.

## Rules
- Match by color or number.
- Twist rule: when a draw-two is active, only another draw-two can be played; every counter adds +2 to the stack.
- If you cannot counter, you draw the full pending stack and lose your turn.
- Empty your hand to end the round.

## Scoring
- Round winner gets `30` base points plus the value of all cards left in opponent hand.
- Number cards score face value.
- Each `+2` card scores `20`.

## Twist
- **Draw-Two Counterplay:** stacking draw-two pressure can swing tempo hard.
- Best play often means holding one `+2` for defense instead of immediate attack.

## Verification
- `pnpm test`
- `pnpm build`
- `pnpm capture`
- Deterministic hooks available:
  - `window.advanceTime(ms)`
  - `window.render_game_to_text()`

## Project Layout
- `src/` gameplay and rendering
- `tests/` deterministic unit and capture tests
- `scripts/` static build copier
- `artifacts/playwright/` screenshots, action payloads, text-state evidence
- `docs/plans/` implementation plan

## GIF Captures
- `clip-opening-hand.gif` - opening hand and board state
- `clip-draw-two-stack.gif` - stacked +2 counterplay sequence
- `clip-pause-reset-loop.gif` - pause/resume/reset behavior
