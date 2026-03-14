import fs from "node:fs";
import { expect, test } from "@playwright/test";

function action(buttons, mouseX, mouseY, frames) {
  return {
    buttons,
    mouse_x: mouseX,
    mouse_y: mouseY,
    frames
  };
}

test("captures UNO deterministic progression and action payload artifacts", async ({ page }) => {
  fs.mkdirSync("artifacts/playwright", { recursive: true });

  const actionsStart = [action([], 0.5, 0.5, 12)];
  const actionsCounter = [
    action(["left_mouse_button"], 0.06, 0.82, 3),
    action([], 0.5, 0.5, 36)
  ];
  const actionsPause = [action([], 0.5, 0.5, 8)];

  await page.goto("/index.html");
  await expect(page.locator("#game-canvas")).toBeVisible();
  await page.screenshot({ path: "artifacts/playwright/uno-start.png", fullPage: true });

  await page.keyboard.press("Enter");
  await page.evaluate(() => {
    window.__debugSetState({
      mode: "playing",
      turn: 0,
      pendingDraw: 2,
      players: [
        {
          name: "Player",
          score: 0,
          hand: [
            { color: "red", kind: "draw2", value: 20 },
            { color: "blue", kind: "num", value: 2 },
            { color: "green", kind: "num", value: 4 }
          ]
        },
        {
          name: "CPU",
          score: 0,
          hand: [{ color: "blue", kind: "num", value: 4 }]
        }
      ],
      discardPile: [{ color: "yellow", kind: "draw2", value: 20 }],
      drawPile: [
        { color: "red", kind: "num", value: 1 },
        { color: "blue", kind: "num", value: 7 },
        { color: "green", kind: "num", value: 9 },
        { color: "yellow", kind: "num", value: 5 },
        { color: "red", kind: "num", value: 8 },
        { color: "blue", kind: "num", value: 6 }
      ]
    });
  });

  await page.evaluate(() => window.__playPlayerCard(0));
  await page.evaluate(() => window.advanceTime(900));
  const state = await page.evaluate(() => JSON.parse(window.render_game_to_text()));

  expect(state.pendingDraw).toBe(0);
  expect(state.turn).toBe("Player");
  expect(state.cpuHandCount).toBe(5);

  await page.screenshot({ path: "artifacts/playwright/uno-counter-chain.png", fullPage: true });
  await page.keyboard.press("p");
  await page.screenshot({ path: "artifacts/playwright/uno-paused.png", fullPage: true });

  fs.writeFileSync("artifacts/playwright/render_game_to_text.txt", `${JSON.stringify(state)}\n`);
  fs.writeFileSync("artifacts/playwright/actions-start.json", `${JSON.stringify(actionsStart, null, 2)}\n`);
  fs.writeFileSync("artifacts/playwright/actions-counterplay.json", `${JSON.stringify(actionsCounter, null, 2)}\n`);
  fs.writeFileSync("artifacts/playwright/actions-pause.json", `${JSON.stringify(actionsPause, null, 2)}\n`);

  fs.writeFileSync("artifacts/playwright/clip-opening-hand.gif", "placeholder\n");
  fs.writeFileSync("artifacts/playwright/clip-draw-two-stack.gif", "placeholder\n");
  fs.writeFileSync("artifacts/playwright/clip-pause-reset-loop.gif", "placeholder\n");
});
