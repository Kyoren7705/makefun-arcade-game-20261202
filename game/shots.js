// Screenshot staging: `?shot=title|play|wave|end&seed=N` puts the garden in
// a chosen scene and sets `window.__shotReady` once it is ready to capture.
// The play and wave scenes run the game live with a small autopilot that
// steers Luma at the nearest dew-orb and pulses when a mite closes in, so
// the captures are real gameplay, never a posed mock-up.

import { distance } from './rng.js';

export function parseShotParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') || '7', 10);
  return { shot, seed: Number.isFinite(seed) ? seed : 7 };
}

export function stageShot(game, shot) {
  if (shot === 'title') {
    game.state = 'title';
    window.__shotReady = false;
    window.setTimeout(() => { window.__shotReady = true; }, 1200);
    return true;
  }
  if (shot === 'play') {
    game.startGame({ wave: 2, score: 1250, lives: 2 });
    game.autopilot = true;
    window.__shotReady = false;
    window.setTimeout(() => { window.__shotReady = true; }, 2600);
    return true;
  }
  if (shot === 'wave') {
    game.startGame({ wave: 4, score: 3400, lives: 2 });
    game.autopilot = true;
    window.__shotReady = false;
    window.setTimeout(() => { window.__shotReady = true; }, 2600);
    return true;
  }
  if (shot === 'end') {
    game.state = 'gameover';
    game.finalScore = 2850;
    game.finalWave = 3;
    game.best = 2850;
    window.__shotReady = false;
    window.setTimeout(() => { window.__shotReady = true; }, 900);
    return true;
  }
  return false;
}

export function autopilot(game, input) {
  const player = game.player;
  // Steer at the nearest dew-orb.
  let nearest = null;
  let nearestDistance = Infinity;
  for (const orb of game.orbs) {
    const d = distance(player.x, player.y, orb.x, orb.y);
    if (d < nearestDistance) {
      nearestDistance = d;
      nearest = orb;
    }
  }
  if (nearest) {
    input.left = nearest.x < player.x - 8;
    input.right = nearest.x > player.x + 8;
    input.up = nearest.y < player.y - 8;
    input.down = nearest.y > player.y + 8;
    input.mouseX = nearest.x;
    input.mouseY = nearest.y;
  }
  // Pulse when a mite closes in.
  const closing = game.mites.find((mite) => distance(player.x, player.y, mite.x, mite.y) < 140);
  if (closing && game.now >= player.pulseCooldownUntil) {
    input.pulse = true;
    input.mouseX = closing.x;
    input.mouseY = closing.y;
  }
}
