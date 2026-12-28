// Derive the entire performance from quest seconds. No inventory, XP or random
// state is mutated by watching, replaying, or seeking through the scene.
export const lampTime = 30,
  duration = 120,
  waveLength = 14,
  ratCount = 6;
export const riverMode = 'Clear the river rats',
  lampMode = 'Light the Landing';
export function liveSeconds(p) {
  if (p?.mode === lampMode) return lampTime - p.left;
  if (p?.mode === riverMode) return duration - p.left;
  return null;
}
export function beat(seconds) {
  const t = Math.max(0, Math.min(seconds, duration));
  const wave = Math.max(0, Math.floor((t - lampTime) / waveLength));
  const local = t - lampTime - wave * waveLength;
  const hits = Number(local >= 3) + Number(local >= 7) + Number(local >= 11);
  const rats = Math.min(ratCount, wave + Number(hits === 3));
  const attack = local < 5 ? 3 : local < 9 ? 7 : 11;
  const phase =
    t < 23 ? 'road' : t < lampTime ? 'lamp' : t < 114 ? 'fight' : t < duration ? 'chest' : 'done';
  const caption = {
    road: t < 9 ? 'Leaving Wickbank' : t < 15 ? 'Crossing the creek' : t < 21 ? 'By the windmill' : 'The ferry landing',
    lamp: 'Lighting the beacon',
    fight:
      hits === 3
        ? 'Rat driven off!'
        : wave === 5
          ? 'The last river rat'
          : 'River rat ' + (wave + 1) + ' of 6',
    chest: 'Opening the ferryman’s chest',
    done: 'Landing secured!',
  }[phase];
  return { t, phase, wave, local, hits, rats, attack, caption };
}
