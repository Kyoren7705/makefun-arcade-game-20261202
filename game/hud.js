// All drawing: the night garden, the firefly and its foes, the HUD with the
// score on top, and the title, pause and game-over screens.

import { WORLD_HEIGHT, WORLD_WIDTH } from './entities.js';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

export function makeDecor(rng) {
  const decor = { stars: [], grass: [], flowers: [] };
  for (let i = 0; i < 70; i++) {
    decor.stars.push({ x: rng() * WORLD_WIDTH, y: rng() * 120, size: 0.6 + rng() * 1.6, phase: rng() * Math.PI * 2 });
  }
  for (let i = 0; i < 46; i++) {
    decor.grass.push({ x: rng() * WORLD_WIDTH, y: WORLD_HEIGHT - rng() * 46, lean: (rng() - 0.5) * 0.6, height: 10 + rng() * 16 });
  }
  for (let i = 0; i < 14; i++) {
    decor.flowers.push({
      x: 30 + rng() * (WORLD_WIDTH - 60),
      y: WORLD_HEIGHT - 14 - rng() * 60,
      color: ['#ff8fb3', '#c9a7ff', '#ffd76a', '#8fe3ff'][i % 4],
      phase: rng() * Math.PI * 2,
    });
  }
  return decor;
}

export function drawGarden(ctx, time, decor) {
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
  sky.addColorStop(0, '#12143d');
  sky.addColorStop(0.45, '#1a2b52');
  sky.addColorStop(1, '#0a1a2e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Moon glow, top right.
  const moon = ctx.createRadialGradient(880, 66, 6, 880, 66, 90);
  moon.addColorStop(0, 'rgba(255, 244, 200, 0.9)');
  moon.addColorStop(0.25, 'rgba(255, 244, 200, 0.28)');
  moon.addColorStop(1, 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = moon;
  ctx.fillRect(770, 0, 190, 170);
  ctx.fillStyle = '#fff4c8';
  ctx.beginPath();
  ctx.arc(880, 66, 26, 0, Math.PI * 2);
  ctx.fill();

  // Twinkling stars.
  for (const star of decor.stars) {
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.8 + star.phase));
    ctx.fillStyle = '#dfe8ff';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;

  // Ground.
  const ground = ctx.createLinearGradient(0, WORLD_HEIGHT - 120, 0, WORLD_HEIGHT);
  ground.addColorStop(0, '#14352a');
  ground.addColorStop(1, '#0a2018');
  ctx.fillStyle = ground;
  ctx.fillRect(0, WORLD_HEIGHT - 120, WORLD_WIDTH, 120);

  // Grass tufts and flowers.
  ctx.strokeStyle = '#2f7a4e';
  ctx.lineWidth = 2;
  for (const blade of decor.grass) {
    ctx.beginPath();
    ctx.moveTo(blade.x, blade.y);
    ctx.quadraticCurveTo(blade.x + blade.lean * 14, blade.y - blade.height * 0.6, blade.x + blade.lean * 18, blade.y - blade.height);
    ctx.stroke();
  }
  for (const flower of decor.flowers) {
    const sway = Math.sin(time * 1.2 + flower.phase) * 2;
    ctx.fillStyle = flower.color;
    for (let p = 0; p < 5; p++) {
      const angle = (p / 5) * Math.PI * 2 + flower.phase;
      ctx.beginPath();
      ctx.arc(flower.x + sway + Math.cos(angle) * 5, flower.y + Math.sin(angle) * 5, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath();
    ctx.arc(flower.x + sway, flower.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawOrb(ctx, orb, time) {
  const bob = Math.sin(time * 2 + orb.bobPhase) * 3;
  const glow = ctx.createRadialGradient(orb.x, orb.y + bob, 2, orb.x, orb.y + bob, 26);
  glow.addColorStop(0, 'rgba(255, 215, 106, 0.85)');
  glow.addColorStop(1, 'rgba(255, 215, 106, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(orb.x - 26, orb.y + bob - 26, 52, 52);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(orb.x, orb.y + bob, orb.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(orb.x - 3, orb.y + bob - 3, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPetal(ctx, petal, time) {
  const bob = Math.sin(time * 1.6 + petal.bobPhase) * 4;
  const glow = ctx.createRadialGradient(petal.x, petal.y + bob, 4, petal.x, petal.y + bob, 44);
  glow.addColorStop(0, 'rgba(255, 143, 179, 0.7)');
  glow.addColorStop(1, 'rgba(255, 143, 179, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(petal.x - 44, petal.y + bob - 44, 88, 88);
  ctx.fillStyle = '#ff8fb3';
  for (let p = 0; p < 6; p++) {
    const angle = (p / 6) * Math.PI * 2 + time * 0.4;
    ctx.beginPath();
    ctx.ellipse(petal.x + Math.cos(angle) * 11, petal.y + bob + Math.sin(angle) * 11, 8, 5, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(petal.x, petal.y + bob, 7, 0, Math.PI * 2);
  ctx.fill();
}

export function drawMite(ctx, mite) {
  ctx.save();
  ctx.translate(mite.x, mite.y);
  ctx.rotate(mite.angle);
  ctx.fillStyle = '#c22547';
  for (let s = 0; s < 8; s++) {
    const angle = (s / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 11, Math.sin(angle) * 11);
    ctx.lineTo(Math.cos(angle + 0.25) * 20, Math.sin(angle + 0.25) * 20);
    ctx.lineTo(Math.cos(angle + 0.5) * 11, Math.sin(angle + 0.5) * 11);
    ctx.fill();
  }
  ctx.fillStyle = '#ff4d6d';
  ctx.beginPath();
  ctx.arc(0, 0, mite.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(5, -4, 3.4, 0, Math.PI * 2);
  ctx.arc(5, 4, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0a12';
  ctx.beginPath();
  ctx.arc(6, -4, 1.8, 0, Math.PI * 2);
  ctx.arc(6, 4, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPlayer(ctx, player, now) {
  const blink = now < player.invulnerableUntil && Math.floor(now * 14) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  const glow = ctx.createRadialGradient(player.x, player.y, 4, player.x, player.y, 52);
  const pulse = 0.55 + 0.25 * Math.sin(player.glowPhase);
  glow.addColorStop(0, `rgba(174, 247, 255, ${pulse})`);
  glow.addColorStop(1, 'rgba(174, 247, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(player.x - 52, player.y - 52, 104, 104);

  // Wings.
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);
  const flap = Math.sin(player.glowPhase * 2.2) * 0.35;
  ctx.fillStyle = 'rgba(220, 250, 255, 0.75)';
  ctx.beginPath();
  ctx.ellipse(-4, -13, 12, 5, -0.5 - flap, 0, Math.PI * 2);
  ctx.ellipse(-4, 13, 12, 5, 0.5 + flap, 0, Math.PI * 2);
  ctx.fill();

  // Body and head.
  ctx.fillStyle = '#0e2a33';
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#aef7ff';
  ctx.beginPath();
  ctx.arc(2, 0, player.radius - 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#08303a';
  ctx.beginPath();
  ctx.arc(6, -4, 2.2, 0, Math.PI * 2);
  ctx.arc(6, 4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPulse(ctx, player, now) {
  if (now >= player.pulseActiveUntil) return;
  const progress = 1 - (player.pulseActiveUntil - now) / 0.35;
  const radius = 20 + progress * player.pulseRadius;
  ctx.strokeStyle = `rgba(174, 247, 255, ${0.9 * (1 - progress)})`;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(player.x, player.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 * (1 - progress)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(player.x, player.y, radius * 0.82, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawParticles(ctx, parts) {
  for (const part of parts) {
    const alpha = 1 - part.age / part.life;
    ctx.globalAlpha = Math.max(alpha, 0);
    ctx.fillStyle = part.color;
    ctx.beginPath();
    ctx.arc(part.x, part.y, part.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawHud(ctx, game) {
  const { player, score, wave, combo, comboUntil, now } = game;
  ctx.fillStyle = 'rgba(4, 8, 24, 0.45)';
  ctx.fillRect(0, 0, WORLD_WIDTH, 64);

  // Lives, top left.
  ctx.fillStyle = '#9fd8e8';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('LIVES', 20, 26);
  for (let i = 0; i < 3; i++) {
    const x = 84 + i * 26;
    ctx.beginPath();
    ctx.arc(x, 21, 8, 0, Math.PI * 2);
    if (i < player.lives) {
      ctx.fillStyle = '#aef7ff';
      ctx.fill();
      ctx.fillStyle = '#08303a';
      ctx.beginPath();
      ctx.arc(x + 2, 21, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(174, 247, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // Pulse cooldown bar under the lives.
  const cooldown = Math.max(0, player.pulseCooldownUntil - now);
  const ready = cooldown <= 0;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  roundRect(ctx, 20, 40, 110, 9, 4);
  ctx.fill();
  ctx.fillStyle = ready ? '#7dfcd6' : '#e8b64c';
  const width = ready ? 110 : 110 * (1 - cooldown / 0.7);
  if (width > 0) {
    roundRect(ctx, 20, 40, width, 9, 4);
    ctx.fill();
  }
  ctx.fillStyle = '#9fd8e8';
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.fillText(ready ? 'PULSE READY' : 'PULSE…', 138, 49);

  // Score, top center.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fd8e8';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText('SCORE', WORLD_WIDTH / 2, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px Verdana, sans-serif';
  ctx.fillText(String(score), WORLD_WIDTH / 2, 54);
  if (now < comboUntil && combo > 1) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.fillText(`COMBO ×${combo.toFixed(2).replace(/\.?0+$/, '')}`, WORLD_WIDTH / 2, 78);
  }

  // Wave, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fd8e8';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText('WAVE', WORLD_WIDTH - 20, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Verdana, sans-serif';
  ctx.fillText(String(wave), WORLD_WIDTH - 20, 54);

  // Wave banner.
  if (game.bannerUntil > now && game.bannerText) {
    const alpha = Math.min(1, (game.bannerUntil - now) / 0.4);
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 34px Verdana, sans-serif';
    ctx.fillText(game.bannerText, WORLD_WIDTH / 2, 150);
    ctx.globalAlpha = 1;
  }

  // Hurt flash.
  if (game.hurtUntil > now) {
    ctx.fillStyle = `rgba(255, 40, 70, ${0.22 * ((game.hurtUntil - now) / 0.35)})`;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }
}

export function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(4, 8, 24, 0.42)';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 64px Verdana, sans-serif';
  ctx.shadowColor = 'rgba(255, 215, 106, 0.8)';
  ctx.shadowBlur = 26;
  ctx.fillText('EMBERGARDEN', WORLD_WIDTH / 2, 208);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#aef7ff';
  ctx.font = 'bold 21px Verdana, sans-serif';
  ctx.fillText('A  F I R E F L Y  H A R V E S T', WORLD_WIDTH / 2, 246);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '16px Verdana, sans-serif';
  ctx.fillText('Gather every dew-orb. Dodge the thorn-mites.', WORLD_WIDTH / 2, 300);
  ctx.fillText('Pop mites with a pulse of light — and mind the moonpetals.', WORLD_WIDTH / 2, 326);
  ctx.fillStyle = '#9fd8e8';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('MOVE  ·  WASD / ARROW KEYS        PULSE  ·  SPACE / CLICK', WORLD_WIDTH / 2, 396);
  ctx.fillText('PAUSE  ·  P        MUTE  ·  M', WORLD_WIDTH / 2, 424);
  if (Math.floor(time * 1.6) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Verdana, sans-serif';
    ctx.fillText('CLICK OR PRESS ENTER TO START', WORLD_WIDTH / 2, 500);
  }
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4, 8, 24, 0.6)';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px Verdana, sans-serif';
  ctx.fillText('PAUSED', WORLD_WIDTH / 2, 310);
  ctx.fillStyle = '#9fd8e8';
  ctx.font = '17px Verdana, sans-serif';
  ctx.fillText('Press P to keep playing', WORLD_WIDTH / 2, 350);
}

export function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(4, 8, 24, 0.66)';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  const panelX = WORLD_WIDTH / 2 - 250;
  const panelY = 150;
  ctx.fillStyle = 'rgba(10, 16, 44, 0.92)';
  roundRect(ctx, panelX, panelY, 500, 330, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.65)';
  ctx.lineWidth = 2;
  roundRect(ctx, panelX, panelY, 500, 330, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 36px Verdana, sans-serif';
  ctx.fillText('THE GARDEN SLEEPS', WORLD_WIDTH / 2, panelY + 62);
  ctx.fillStyle = '#9fd8e8';
  ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.fillText('FINAL SCORE', WORLD_WIDTH / 2, panelY + 108);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px Verdana, sans-serif';
  ctx.fillText(String(game.finalScore), WORLD_WIDTH / 2, panelY + 168);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '17px Verdana, sans-serif';
  ctx.fillText(`Wave reached: ${game.finalWave}      Best: ${game.best}`, WORLD_WIDTH / 2, panelY + 212);
  if (game.finalScore >= game.best && game.finalScore > 0) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 16px Verdana, sans-serif';
    ctx.fillText('★ NEW BEST HARVEST ★', WORLD_WIDTH / 2, panelY + 244);
  }
  ctx.fillStyle = '#9fd8e8';
  ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', WORLD_WIDTH / 2, panelY + 292);
}
