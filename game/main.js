// Embergarden: bootstrap, input, the game loop and the rules. Luma the
// firefly gathers dew-orbs, pops thorn-mites with a pulse of light, and the
// harvest grows harder wave by wave until the garden sleeps.

import { SoundEngine } from './audio.js';
import { WORLD_HEIGHT, WORLD_WIDTH, makeMite, makeParticles, makePlayer, updateMite, updateParticles, updatePlayer } from './entities.js';
import { drawGameOver, drawGarden, drawHud, drawMite, drawOrb, drawParticles, drawPaused, drawPetal, drawPlayer, drawPulse, drawTitle, makeDecor } from './hud.js';
import { distance, mulberry32 } from './rng.js';
import { autopilot, parseShotParams, stageShot } from './shots.js';
import { buildWave, miteCountForWave } from './waves.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const view = { scale: 1, offsetX: 0, offsetY: 0 };

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
  view.scale = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
  view.offsetX = (width - WORLD_WIDTH * view.scale) / 2;
  view.offsetY = (height - WORLD_HEIGHT * view.scale) / 2;
}

window.addEventListener('resize', resize);
resize();

const input = {
  left: false, right: false, up: false, down: false,
  mouseX: WORLD_WIDTH / 2, mouseY: WORLD_HEIGHT / 2 - 100,
  pulse: false,
};

function toWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left - view.offsetX) / view.scale,
    y: (clientY - rect.top - view.offsetY) / view.scale,
  };
}

const game = {
  state: 'title',
  score: 0,
  wave: 1,
  streak: 0,
  combo: 1,
  comboUntil: 0,
  player: makePlayer(),
  orbs: [],
  mites: [],
  petal: null,
  particles: [],
  decor: null,
  bannerText: '',
  bannerUntil: 0,
  hurtUntil: 0,
  finalScore: 0,
  finalWave: 1,
  best: 0,
  now: 0,
  time: 0,
  autopilot: false,
  respawnTimers: [],
  rng: mulberry32(7),
  sound: new SoundEngine(),
};

game.decor = makeDecor(mulberry32(20261202));

try {
  game.best = Number.parseInt(window.localStorage.getItem('embergarden-best') || '0', 10) || 0;
} catch {
  game.best = 0;
}

function saveBest() {
  try {
    window.localStorage.setItem('embergarden-best', String(game.best));
  } catch {
    // Storage unavailable (private mode, file URL): the best score just
    // does not persist, the game plays the same.
  }
}

function startGame(options = {}) {
  const wave = options.wave ?? 1;
  game.state = 'playing';
  game.score = options.score ?? 0;
  game.wave = wave;
  game.streak = 0;
  game.combo = 1;
  game.comboUntil = 0;
  game.player = makePlayer();
  game.player.lives = options.lives ?? 3;
  game.particles = [];
  game.respawnTimers = [];
  game.hurtUntil = 0;
  const built = buildWave(game.rng, wave, game.player);
  game.orbs = built.orbs;
  game.mites = built.mites;
  game.petal = built.petal;
  game.bannerText = `WAVE ${wave}`;
  game.bannerUntil = game.now + 1.6;
}

function endGame() {
  game.state = 'gameover';
  game.finalScore = game.score;
  game.finalWave = game.wave;
  if (game.score > game.best) {
    game.best = game.score;
    saveBest();
  }
  game.sound.gameOver();
}

function firePulse() {
  const player = game.player;
  if (game.now < player.pulseCooldownUntil) return;
  player.pulseCooldownUntil = game.now + 0.7;
  player.pulseActiveUntil = game.now + 0.35;
  let popped = 0;
  game.mites = game.mites.filter((mite) => {
    if (distance(player.x, player.y, mite.x, mite.y) <= player.pulseRadius) {
      popped += 1;
      game.particles.push(...makeParticles(mite.x, mite.y, '#ff8fb3', 12, 160));
      return false;
    }
    return true;
  });
  if (popped > 0) {
    game.score += popped * 50;
    game.sound.pop();
    for (let i = 0; i < popped; i++) game.respawnTimers.push(game.now + 1.5);
  }
}

function waveClear() {
  game.score += 250;
  game.wave += 1;
  game.bannerText = `WAVE ${game.wave} — KEEP HARVESTING`;
  game.bannerUntil = game.now + 1.8;
  game.sound.waveClear();
  const built = buildWave(game.rng, game.wave, game.player);
  game.orbs = built.orbs;
  game.mites = built.mites;
  game.petal = built.petal;
}

function update(dt) {
  game.now += dt;
  game.time += dt;
  if (game.state !== 'playing') return;

  if (game.autopilot) autopilot(game, input);
  updatePlayer(game.player, input, dt, game.now);

  if (input.pulse) {
    firePulse();
    input.pulse = false;
  }

  for (const mite of game.mites) updateMite(mite, game.player, dt, game.now);
  game.particles = updateParticles(game.particles, dt);

  // Respawn popped mites so the pressure never lets up.
  const due = [];
  game.respawnTimers = game.respawnTimers.filter((at) => {
    if (at <= game.now) {
      due.push(at);
      return false;
    }
    return true;
  });
  for (const _at of due) {
    if (game.mites.length < miteCountForWave(game.wave)) {
      game.mites.push(makeMite(game.rng, game.wave, game.player));
    }
  }

  // Dew-orbs.
  for (let i = game.orbs.length - 1; i >= 0; i--) {
    const orb = game.orbs[i];
    if (distance(game.player.x, game.player.y, orb.x, orb.y) < game.player.radius + orb.radius - 2) {
      game.orbs.splice(i, 1);
      game.streak += 1;
      game.combo = 1 + Math.min(game.streak - 1, 8) * 0.25;
      game.comboUntil = game.now + 2.5;
      game.score += Math.round(100 * game.combo);
      game.particles.push(...makeParticles(orb.x, orb.y, '#ffd76a', 10, 140));
      game.sound.pickup(game.streak);
    }
  }
  if (game.now > game.comboUntil) {
    game.streak = 0;
    game.combo = 1;
  }

  // Moonpetal.
  if (game.petal && !game.petal.taken
    && distance(game.player.x, game.player.y, game.petal.x, game.petal.y) < game.player.radius + game.petal.radius) {
    game.petal.taken = true;
    game.score += 500;
    game.particles.push(...makeParticles(game.petal.x, game.petal.y, '#ff8fb3', 18, 200));
    game.sound.petal();
  }

  // Thorn-mites.
  if (game.now >= game.player.invulnerableUntil) {
    for (const mite of game.mites) {
      if (distance(game.player.x, game.player.y, mite.x, mite.y) < game.player.radius + mite.radius - 4) {
        game.player.lives -= 1;
        game.player.invulnerableUntil = game.now + 1.5;
        game.hurtUntil = game.now + 0.35;
        game.streak = 0;
        game.combo = 1;
        game.particles.push(...makeParticles(game.player.x, game.player.y, '#ff4d6d', 14, 180));
        game.sound.hurt();
        if (game.player.lives <= 0) endGame();
        break;
      }
    }
  }

  if (game.state === 'playing' && game.orbs.length === 0) waveClear();
}

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#070818';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.offsetX, view.offsetY);

  drawGarden(ctx, game.time, game.decor);
  for (const orb of game.orbs) drawOrb(ctx, orb, game.time);
  if (game.petal && !game.petal.taken) drawPetal(ctx, game.petal, game.time);
  for (const mite of game.mites) drawMite(ctx, mite);
  if (game.state === 'title') {
    // A firefly drifts over the title so the cover is alive, not empty.
    game.player.x = WORLD_WIDTH / 2 + Math.sin(game.time * 0.5) * 36;
    game.player.y = 352 + Math.sin(game.time * 1.3) * 8;
    game.player.angle = -Math.PI / 2 + Math.sin(game.time * 0.5) * 0.3;
    game.player.glowPhase = game.time * 6;
    drawPlayer(ctx, game.player, game.now);
  } else {
    drawPlayer(ctx, game.player, game.now);
  }
  drawPulse(ctx, game.player, game.now);
  drawParticles(ctx, game.particles);

  if (game.state === 'playing' || game.state === 'paused') drawHud(ctx, game);
  if (game.state === 'title') drawTitle(ctx, game.time);
  if (game.state === 'paused') drawPaused(ctx);
  if (game.state === 'gameover') drawGameOver(ctx, game);
}

let last = performance.now();
function loop(nowMs) {
  const dt = Math.min((nowMs - last) / 1000, 0.05);
  last = nowMs;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

// ---- Input: keyboard and mouse ----

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
};

window.addEventListener('keydown', (event) => {
  if (KEYMAP[event.code] !== undefined) {
    input[KEYMAP[event.code]] = true;
    event.preventDefault();
  }
  if (event.code === 'Space') {
    input.pulse = true;
    event.preventDefault();
  }
  if (event.code === 'Enter' && game.state === 'title') {
    game.sound.ensure();
    game.sound.click();
    startGame();
  }
  if (event.code === 'KeyR' && (game.state === 'gameover' || game.state === 'playing')) {
    startGame();
  }
  if (event.code === 'KeyP' && (game.state === 'playing' || game.state === 'paused')) {
    game.state = game.state === 'playing' ? 'paused' : 'playing';
  }
  if (event.code === 'KeyM') {
    game.sound.ensure();
    game.sound.toggleMute();
  }
});

window.addEventListener('keyup', (event) => {
  if (KEYMAP[event.code] !== undefined) input[KEYMAP[event.code]] = false;
});

canvas.addEventListener('mousemove', (event) => {
  const world = toWorld(event.clientX, event.clientY);
  input.mouseX = world.x;
  input.mouseY = world.y;
});

canvas.addEventListener('mousedown', (event) => {
  game.sound.ensure();
  const world = toWorld(event.clientX, event.clientY);
  input.mouseX = world.x;
  input.mouseY = world.y;
  if (game.state === 'title') {
    game.sound.click();
    startGame();
  } else if (game.state === 'gameover') {
    game.sound.click();
    startGame();
  } else if (game.state === 'playing') {
    input.pulse = true;
  }
});

// ---- Screenshot staging (?shot=title|play|wave|end&seed=N) ----

const { shot, seed } = parseShotParams();
game.rng = mulberry32(seed);
game.decor = makeDecor(mulberry32(seed * 101 + 7));
if (shot) {
  game.startGame = startGame;
  stageShot(game, shot);
}

// Handle for the play-test driver.
window.__game = game;

requestAnimationFrame(loop);
