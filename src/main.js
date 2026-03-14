import { createGame, input, renderGameToText, step } from "./game-core.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const state = createGame(20260314);
const cardRects = [];

function drawCard(x, y, card, active) {
  const w = 74;
  const h = 106;
  ctx.fillStyle = card.color;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = active ? "#f9f871" : "#0e1e24";
  ctx.lineWidth = active ? 4 : 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px ui-sans-serif, system-ui";
  const text = card.kind === "draw2" ? "+2" : String(card.value);
  ctx.fillText(text, x + 24, y + 58);
  return { x, y, w, h };
}

function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, "#103c4a");
  grad.addColorStop(1, "#1d5f77");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function render() {
  drawBackground();

  ctx.fillStyle = "#e9f4fb";
  ctx.font = "700 30px ui-sans-serif, system-ui";
  ctx.fillText("UNO: Draw-Two Counterplay", 24, 44);

  ctx.font = "600 20px ui-sans-serif, system-ui";
  ctx.fillText(`Mode: ${state.mode}`, 24, 78);
  ctx.fillText(`Turn: ${state.players[state.turn].name}`, 24, 104);
  ctx.fillText(`Pending Draw: ${state.pendingDraw}`, 24, 130);
  ctx.fillText(`Score P:${state.players[0].score} CPU:${state.players[1].score}`, 24, 156);

  const top = state.discardPile.at(-1);
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Top Card", 440, 130);
  drawCard(450, 150, top, false);

  ctx.fillStyle = "#f4fbff";
  ctx.fillText(`CPU Hand: ${state.players[1].hand.length} cards`, 640, 90);
  ctx.fillText(`Draw Pile: ${state.drawPile.length}`, 640, 120);

  cardRects.length = 0;
  const hand = state.players[0].hand;
  const rowY = 390;
  for (let i = 0; i < hand.length; i += 1) {
    const x = 20 + i * 78;
    const playable = state.mode === "playing" && state.turn === 0;
    const rect = drawCard(x, rowY, hand[i], playable);
    cardRects.push({ ...rect, index: i });
  }

  ctx.fillStyle = "#e8f8ff";
  ctx.font = "500 18px ui-sans-serif, system-ui";
  ctx.fillText(state.message, 24, 206);
  ctx.fillText("Keys: Enter start, P pause, R reset, Space draw/pass", 24, 236);
}

function tick() {
  step(state, 1000 / 60);
  render();
  requestAnimationFrame(tick);
}

canvas.addEventListener("click", (event) => {
  const bounds = canvas.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * canvas.width;
  const y = ((event.clientY - bounds.top) / bounds.height) * canvas.height;
  for (const rect of cardRects) {
    const inside = x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
    if (inside) {
      input(state, "playCard", { index: rect.index });
      render();
      break;
    }
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Enter") input(state, "start");
  if (event.key.toLowerCase() === "p") input(state, "togglePause");
  if (event.key.toLowerCase() === "r") input(state, "reset");
  if (event.key === " ") input(state, "draw");
  if (event.key.toLowerCase() === "f") {
    if (!document.fullscreenElement) {
      canvas.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }
  render();
});

window.advanceTime = (ms) => {
  const steps = Math.max(1, Math.round(ms / (1000 / 60)));
  for (let i = 0; i < steps; i += 1) {
    step(state, 1000 / 60);
  }
  render();
};

window.render_game_to_text = () => renderGameToText(state);
window.__playPlayerCard = (index) => {
  input(state, "playCard", { index });
  render();
};
window.__debugSetState = (payload) => {
  input(state, "debugSetState", payload);
  render();
};

render();
tick();
