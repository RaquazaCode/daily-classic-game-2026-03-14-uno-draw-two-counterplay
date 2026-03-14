import assert from "node:assert/strict";
import test from "node:test";

import { createGame, input, renderGameToText, step } from "../src/game-core.js";

function view(state) {
  return JSON.parse(renderGameToText(state));
}

test("starts in title mode with deterministic opening hand size", () => {
  const state = createGame(20260314);
  const snapshot = view(state);
  assert.equal(snapshot.mode, "title");
  assert.equal(snapshot.playerHand.length, 7);
  assert.equal(snapshot.cpuHandCount, 7);
});

test("draw-two counterplay stacks pending draw and resolves with forced draw", () => {
  const state = createGame(5);
  input(state, "start");
  input(state, "debugSetState", {
    mode: "playing",
    turn: 0,
    pendingDraw: 2,
    players: [
      {
        name: "Player",
        score: 0,
        hand: [
          { color: "blue", kind: "draw2", value: 20 },
          { color: "red", kind: "num", value: 9 }
        ]
      },
      {
        name: "CPU",
        score: 0,
        hand: [
          { color: "green", kind: "num", value: 3 }
        ]
      }
    ],
    discardPile: [{ color: "red", kind: "draw2", value: 20 }],
    drawPile: [
      { color: "yellow", kind: "num", value: 1 },
      { color: "yellow", kind: "num", value: 2 },
      { color: "yellow", kind: "num", value: 3 },
      { color: "yellow", kind: "num", value: 4 },
      { color: "yellow", kind: "num", value: 5 }
    ]
  });

  input(state, "playCard", { index: 0 });
  let snapshot = view(state);
  assert.equal(snapshot.pendingDraw, 4);
  assert.equal(snapshot.turn, "CPU");

  step(state, 800);
  snapshot = view(state);
  assert.equal(snapshot.pendingDraw, 0);
  assert.equal(snapshot.cpuHandCount, 5);
  assert.equal(snapshot.turn, "Player");
});

test("pause freezes time and reset returns to title", () => {
  const state = createGame(9);
  input(state, "start");
  step(state, 1000);
  const before = view(state);

  input(state, "togglePause");
  step(state, 3000);
  const paused = view(state);
  assert.equal(paused.mode, "paused");
  assert.equal(paused.timeMs, before.timeMs);

  input(state, "reset");
  const reset = view(state);
  assert.equal(reset.mode, "title");
  assert.equal(reset.pendingDraw, 0);
  assert.equal(reset.playerHand.length, 7);
});
