const COLORS = ["red", "green", "blue", "yellow"];

function createRng(seed) {
  let value = (seed >>> 0) || 1;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

function makeDeck(rng) {
  const deck = [];
  for (const color of COLORS) {
    deck.push({ color, kind: "num", value: 0 });
    for (let n = 1; n <= 9; n += 1) {
      deck.push({ color, kind: "num", value: n });
      deck.push({ color, kind: "num", value: n });
    }
    deck.push({ color, kind: "draw2", value: 20 });
    deck.push({ color, kind: "draw2", value: 20 });
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function cardText(card) {
  return card.kind === "draw2" ? `${card.color.toUpperCase()}+2` : `${card.color[0].toUpperCase()}${card.value}`;
}

function canPlay(card, topCard, pendingDraw) {
  if (pendingDraw > 0) {
    return card.kind === "draw2";
  }
  return card.color === topCard.color || (card.kind === topCard.kind && card.kind === "draw2") || (card.kind === "num" && topCard.kind === "num" && card.value === topCard.value);
}

function drawCards(state, playerIndex, count) {
  for (let i = 0; i < count; i += 1) {
    if (state.drawPile.length === 0) {
      const recycle = state.discardPile.slice(0, -1);
      state.discardPile = [state.discardPile.at(-1)];
      const rng = createRng(state.seed + state.turnCount + i + 99);
      for (let r = recycle.length - 1; r > 0; r -= 1) {
        const j = Math.floor(rng() * (r + 1));
        [recycle[r], recycle[j]] = [recycle[j], recycle[r]];
      }
      state.drawPile.push(...recycle);
    }
    const next = state.drawPile.pop();
    if (next) {
      state.players[playerIndex].hand.push(next);
    }
  }
}

function scoreCard(card) {
  return card.kind === "draw2" ? 20 : card.value;
}

function finishRound(state, winnerIndex) {
  const loserIndex = winnerIndex === 0 ? 1 : 0;
  const bonus = state.players[loserIndex].hand.reduce((sum, card) => sum + scoreCard(card), 0);
  state.players[winnerIndex].score += bonus + 30;
  state.mode = "round_over";
  state.winner = state.players[winnerIndex].name;
  state.message = `${state.players[winnerIndex].name} wins the round (+${bonus + 30})`;
}

function nextTurn(state) {
  state.turn = state.turn === 0 ? 1 : 0;
  state.turnCount += 1;
  state.aiDelayMs = 0;
}

function playIndex(state, playerIndex, cardIndex) {
  if (state.mode !== "playing") return false;
  if (playerIndex !== state.turn) return false;

  const hand = state.players[playerIndex].hand;
  const card = hand[cardIndex];
  if (!card) return false;
  const top = state.discardPile.at(-1);
  if (!canPlay(card, top, state.pendingDraw)) return false;

  hand.splice(cardIndex, 1);
  state.discardPile.push(card);

  if (card.kind === "draw2") {
    state.pendingDraw += 2;
    state.message = `${state.players[playerIndex].name} played ${cardText(card)}. Counter with +2 or draw ${state.pendingDraw}.`;
  } else {
    state.pendingDraw = 0;
    state.message = `${state.players[playerIndex].name} played ${cardText(card)}.`;
  }

  if (hand.length === 0) {
    finishRound(state, playerIndex);
    return true;
  }

  nextTurn(state);
  return true;
}

function enforceDrawPenalty(state, playerIndex) {
  if (state.pendingDraw <= 0) return false;
  const amount = state.pendingDraw;
  drawCards(state, playerIndex, amount);
  state.pendingDraw = 0;
  state.message = `${state.players[playerIndex].name} drew ${amount} cards.`;
  nextTurn(state);
  return true;
}

function aiTurn(state) {
  if (state.mode !== "playing" || state.turn !== 1) return;
  if (state.aiDelayMs < 650) return;

  const hand = state.players[1].hand;
  const top = state.discardPile.at(-1);
  const playable = hand.findIndex((card) => canPlay(card, top, state.pendingDraw));
  if (playable >= 0) {
    playIndex(state, 1, playable);
    return;
  }

  if (state.pendingDraw > 0) {
    enforceDrawPenalty(state, 1);
    return;
  }

  drawCards(state, 1, 1);
  state.message = "CPU draws 1 card.";
  nextTurn(state);
}

export function createGame(seed = 1) {
  const rng = createRng(seed);
  const deck = makeDeck(rng);
  const players = [
    { name: "Player", hand: [], score: 0 },
    { name: "CPU", hand: [], score: 0 }
  ];

  for (let i = 0; i < 7; i += 1) {
    players[0].hand.push(deck.pop());
    players[1].hand.push(deck.pop());
  }

  const first = deck.pop();
  const discard = [first.kind === "draw2" ? { color: "red", kind: "num", value: 0 } : first];

  return {
    seed,
    mode: "title",
    players,
    drawPile: deck,
    discardPile: discard,
    turn: 0,
    pendingDraw: 0,
    turnCount: 0,
    timeMs: 0,
    aiDelayMs: 0,
    winner: null,
    message: "Press Enter to start"
  };
}

export function step(state, ms) {
  if (state.mode !== "playing") return;
  state.timeMs += ms;
  if (state.turn === 1) {
    state.aiDelayMs += ms;
    aiTurn(state);
  }
}

export function input(state, action, payload = {}) {
  switch (action) {
    case "start":
      if (state.mode === "title" || state.mode === "round_over") {
        state.mode = "playing";
        state.message = "Round started. Match color or value.";
      }
      break;
    case "togglePause":
      if (state.mode === "playing") {
        state.mode = "paused";
        state.message = "Paused";
      } else if (state.mode === "paused") {
        state.mode = "playing";
        state.message = "Resumed";
      }
      break;
    case "reset": {
      const seed = state.seed;
      const fresh = createGame(seed);
      Object.assign(state, fresh);
      break;
    }
    case "draw":
      if (state.mode !== "playing" || state.turn !== 0) break;
      if (state.pendingDraw > 0) {
        enforceDrawPenalty(state, 0);
      } else {
        drawCards(state, 0, 1);
        state.message = "Player draws 1 card.";
        nextTurn(state);
      }
      break;
    case "playCard":
      playIndex(state, 0, payload.index);
      break;
    case "debugSetState":
      if (payload.players) state.players = payload.players;
      if (payload.discardPile) state.discardPile = payload.discardPile;
      if (typeof payload.turn === "number") state.turn = payload.turn;
      if (typeof payload.pendingDraw === "number") state.pendingDraw = payload.pendingDraw;
      if (payload.drawPile) state.drawPile = payload.drawPile;
      if (typeof payload.mode === "string") state.mode = payload.mode;
      break;
    default:
      break;
  }
}

export function renderGameToText(state) {
  return JSON.stringify({
    mode: state.mode,
    coordinateSystem: "card-row index starts at 0 from left to right",
    turn: state.players[state.turn]?.name ?? "n/a",
    topCard: cardText(state.discardPile.at(-1)),
    pendingDraw: state.pendingDraw,
    playerHand: state.players[0].hand.map(cardText),
    cpuHandCount: state.players[1].hand.length,
    drawPileCount: state.drawPile.length,
    score: {
      player: state.players[0].score,
      cpu: state.players[1].score
    },
    winner: state.winner,
    timeMs: state.timeMs,
    message: state.message
  });
}
