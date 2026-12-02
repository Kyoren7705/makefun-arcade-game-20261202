// Waves: each wave is a harvest. More dew-orbs to gather, more thorn-mites
// to dodge, and from wave 2 a moonpetal worth a fortune. Clearing every orb
// in a wave opens the next one.

import { makeMite, makeOrb, makePetal } from './entities.js';

export function orbCountForWave(wave) {
  return 6 + wave * 2;
}

export function miteCountForWave(wave) {
  return Math.min(2 + wave, 14);
}

export function buildWave(rng, wave, player) {
  const orbs = [];
  for (let i = 0; i < orbCountForWave(wave); i++) orbs.push(makeOrb(rng, wave));
  const mites = [];
  for (let i = 0; i < miteCountForWave(wave); i++) mites.push(makeMite(rng, wave, player));
  const petal = wave >= 2 ? makePetal(rng) : null;
  return { orbs, mites, petal };
}
