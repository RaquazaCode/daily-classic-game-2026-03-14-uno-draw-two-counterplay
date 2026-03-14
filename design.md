# Design: UNO Draw-Two Counterplay

## Goal
Build a deterministic UNO-inspired single-player round with one focused twist: when a `+2` is active, the next player may counter by playing any `+2`, stacking the penalty.

## Core Loop
1. Player starts the round and can play one card or draw.
2. On `+2`, pending draw increases and passes turn.
3. If next player cannot/will not counter with `+2`, they draw the full stacked amount.
4. First player to empty hand wins, earning round score from opponent hand value.

## Controls
- `Enter`: start round
- Mouse click card: play selected card
- `Space`: draw card / accept draw penalty
- `P`: pause/resume
- `R`: reset session
- `F`: fullscreen

## Determinism Hooks
- `window.advanceTime(ms)` advances simulation in fixed 60 FPS steps.
- `window.render_game_to_text()` returns JSON state for non-visual validation.
