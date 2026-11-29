// What a DualSense's extras say (52in1's Catalogue v1, *The DualSense*): pure, no engine. drover/ui/pad.js drives them.
//  - the light bar: how Jo is. The outfit's ochre; red when she is hurt, pulsing near death; deep red while the law wants
//    her; pale blue in Hush.
//  - R2 while she aims: the gun in her hand. A revolver's or a repeater's break, the shotgun's heavier one, the bow's
//    draw (52in1's words: weapon [from, to, strength], resist [from, strength], 0..1 of the travel and the force).
export const PAD = { ochre: '#b5762a', hurt: '#d0402a', dying: ['#ff2a1a', '#5a0a06'], wanted: '#a3121a', hush: '#9ec8ff' };
const TRIGGER = { revolver: { weapon: [.3, .55, .6] }, repeater: { weapon: [.3, .6, .7] }, shotgun: { weapon: [.35, .65, .95] }, bow: { resist: [.15, .7] } };
/** the light bar for a state { hp (0..1), wanted, hush } at t seconds; null: no player (the hub's glow, or blue) */
export function lightOf(s, t = 0) {
  if (!s) return null;
  if (s.hp < .25) return PAD.dying[Math.floor(t * 3) % 2];   // (three beats a second)
  return s.hp < .5 ? PAD.hurt : s.wanted ? PAD.wanted : s.hush ? PAD.hush : PAD.ochre;
}
/** R2's push for a state { aiming, weapon }: null (free) unless she aims a gun or the bow */
export function triggerOf(s) { return s && s.aiming ? TRIGGER[s.weapon] || null : null; }
