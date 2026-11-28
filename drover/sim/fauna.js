// The species of the basin's wildlife (S9), pure: their rigs, health, how near a rider may come, speeds, herds, the
// right weapons, meat and pelt prices by grade (the butcher, §8); and the pelt grade rule. play/wildlife.js moves them.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const PRINT_LIFE = 180;   // seconds a print lasts (decision 037)
/** the species: the rig, health, how near a rider may come, its speeds by gait, a herd's size, the right weapons,
 *  meat and the pelt's price by grade (dollars at the butcher, §8) */
export const FAUNA = {
  pronghorn: { rig: 'pronghorn', hp: 55, wary: 70, speed: [0, 20, 60, 120, 230], herd: [4, 7], fit: ['bow', 'repeater'], meat: 3, pelt: [3, 7, 12], small: false },
  rabbit: { rig: 'rabbit', hp: 10, wary: 22, speed: [0, 14, 40, 90, 170], herd: [1, 1], fit: ['bow', 'revolver'], meat: 1, pelt: [1, 2, 3], small: true },
  coyote: { rig: 'coyote', hp: 35, wary: 45, speed: [0, 22, 60, 110, 200], herd: [1, 2], fit: ['repeater', 'bow'], meat: 1, pelt: [2, 4, 6], small: true },
  wolf: { rig: 'wolf', hp: 70, wary: 0, speed: [0, 24, 64, 120, 215], herd: [3, 3], fit: ['repeater', 'bow'], meat: 2, pelt: [5, 10, 18], small: false }
};
/** the pelt's grade from the animal's quality, the killing weapon and where the shots struck */
export function gradeOf(kind, quality, weapon, worstZone) {
  const F = FAUNA[kind], fit = F.fit.includes(weapon) ? 0 : -1, hit = weapon === 'shotgun' && F.small ? -2 : worstZone === 'head' || worstZone === 'chest' ? 0 : -1;
  return clamp(quality + fit + hit, 1, 3);
}
