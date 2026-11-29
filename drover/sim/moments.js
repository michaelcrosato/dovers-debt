// The moments (52in1's Session Protocol v1, *Moments*): pure data, no engine, read by the game (modes/moment.js) and by
// the build (build/page.mjs writes each one's hub:moment tag: ID VERB SECONDS GOAL, the goal its line's English).
const E_ = 0, W_ = Math.PI;   // (facing east, west)
/** the moments: verb and seconds as hub:moment says them, the region the stage is built for; a race: the Mail Run's post
 *  it starts at (from) and how many posts on it rides through; a gunfight: where the player starts (metres, yaw: turned a
 *  little away, so the draw starts with a turn) and the gunmen (metres, yaw), who stand, or hunt (ride in from afar) */
export const MOMENTS = {
  'first-post': { verb: 'race', seconds: 25, region: 'mail', from: 0, posts: 1 },
  'two-posts': { verb: 'race', seconds: 30, region: 'mail', from: 2, posts: 2 },
  'quick-draw': { verb: 'defeat', seconds: 20, region: 'showdown', at: [1250, 1040.5, E_ + .6], guns: [[1280, 1040.5, W_]] },
  'two-guns': { verb: 'defeat', seconds: 40, region: 'showdown', at: [1245, 1040.5, E_ - .6], guns: [[1283, 1037, W_], [1283, 1044, W_]] },
  outlast: { verb: 'survive', seconds: 30, region: 'showdown', at: [1260, 1040.5, E_], guns: [[1185, 1040.5, E_], [1335, 1040.5, W_], [1180, 1044, E_]], hunt: true }
};
/** a moment's line: its goal, on the HUD and (its English) in its hub:moment tag */
export const lineOf = id => 'moment.' + id.replace(/-/g, '_');
