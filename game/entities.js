// The garden's actors: Luma the firefly, dew-orbs, thorn-mites, moonpetals
// and the light particles they leave behind. All art is drawn in code.

import { clamp, distance, rand } from './rng.js';

export const WORLD_WIDTH = 960;
export const WORLD_HEIGHT = 640;

export function makePlayer() {
  return {
    x: WORLD_WIDTH / 2,
    y: WORLD_HEIGHT / 2 + 80,
    radius: 14,
    speed: 270,
    angle: -Math.PI / 2,
    lives: 3,
    invulnerableUntil: 0,
    pulseCooldownUntil: 0,
    pulseActiveUntil: 0,
    pulseRadius: 118,
    glowPhase: 0,
  };
}

export function makeOrb(rng, wave) {
  return {
    x: rand(rng, 60, WORLD_WIDTH - 60),
    y: rand(rng, 110, WORLD_HEIGHT - 70),
    radius: 10,
    bobPhase: rand(rng, 0, Math.PI * 2),
    twinkle: rand(rng, 0.6, 1),
    wave,
  };
}

export function makeMite(rng, wave, player) {
  // Spawn at a garden edge, away from the firefly.
  const side = Math.floor(rng() * 4);
  let x;
  let y;
  if (side === 0) { x = rand(rng, 40, WORLD_WIDTH - 40); y = 70; }
  else if (side === 1) { x = rand(rng, 40, WORLD_WIDTH - 40); y = WORLD_HEIGHT - 40; }
  else if (side === 2) { x = 40; y = rand(rng, 90, WORLD_HEIGHT - 40); }
  else { x = WORLD_WIDTH - 40; y = rand(rng, 90, WORLD_HEIGHT - 40); }
  if (distance(x, y, player.x, player.y) < 220) {
    x = WORLD_WIDTH - x;
    y = WORLD_HEIGHT - y;
  }
  return {
    x,
    y,
    radius: 13,
    speed: Math.min(72 + wave * 9, 185),
    wobblePhase: rand(rng, 0, Math.PI * 2),
    wobbleSpeed: rand(rng, 1.5, 3),
    angle: 0,
  };
}

export function makePetal(rng) {
  return {
    x: rand(rng, 120, WORLD_WIDTH - 120),
    y: rand(rng, 140, WORLD_HEIGHT - 120),
    radius: 16,
    bobPhase: rand(rng, 0, Math.PI * 2),
    taken: false,
  };
}

export function makeParticles(x, y, color, count, speed) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = speed * (0.4 + Math.random() * 0.8);
    parts.push({
      x, y, color,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: 0.55 + Math.random() * 0.35,
      age: 0,
      size: 2 + Math.random() * 3,
    });
  }
  return parts;
}

export function updatePlayer(player, input, dt, now) {
  let dx = 0;
  let dy = 0;
  if (input.left) dx -= 1;
  if (input.right) dx += 1;
  if (input.up) dy -= 1;
  if (input.down) dy += 1;
  if (dx !== 0 || dy !== 0) {
    const length = Math.hypot(dx, dy);
    player.x += (dx / length) * player.speed * dt;
    player.y += (dy / length) * player.speed * dt;
  }
  player.x = clamp(player.x, 28, WORLD_WIDTH - 28);
  player.y = clamp(player.y, 92, WORLD_HEIGHT - 28);
  player.angle = Math.atan2(input.mouseY - player.y, input.mouseX - player.x);
  player.glowPhase += dt * 6;
}

export function updateMite(mite, player, dt, now) {
  const wobble = Math.sin(now * mite.wobbleSpeed + mite.wobblePhase) * 0.55;
  const angle = Math.atan2(player.y - mite.y, player.x - mite.x) + wobble;
  mite.angle = angle;
  mite.x += Math.cos(angle) * mite.speed * dt;
  mite.y += Math.sin(angle) * mite.speed * dt;
  mite.x = clamp(mite.x, 20, WORLD_WIDTH - 20);
  mite.y = clamp(mite.y, 84, WORLD_HEIGHT - 20);
}

export function updateParticles(parts, dt) {
  for (const part of parts) {
    part.age += dt;
    part.x += part.vx * dt;
    part.y += part.vy * dt;
    part.vx *= 0.96;
    part.vy *= 0.96;
  }
  return parts.filter((part) => part.age < part.life);
}
