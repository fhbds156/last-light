// The keeper's walk: one foot in front of the other along the floor line.
// Pure motion — world.js decides where he is going, this only gets him there.

import { WALK_SPEED } from './config.js';

/** Point the keeper at `x` and set him walking. Returns nothing. */
export function startWalk(keeper, x) {
  keeper.targetX = x;
  keeper.facing = x >= keeper.x ? 1 : -1;
  keeper.walking = true;
}

/**
 * Move the keeper one step. Returns 'arrived' on the step he reaches his
 * target, 'walking' while he is still on the way, 'idle' when he is standing.
 */
export function stepWalk(keeper, dt) {
  if (!keeper.walking) return 'idle';
  const dx = keeper.targetX - keeper.x;
  const stepLen = WALK_SPEED * dt;
  if (Math.abs(dx) <= stepLen) {
    keeper.x = keeper.targetX;
    keeper.walking = false;
    keeper.bob = 0;
    return 'arrived';
  }
  keeper.x += Math.sign(dx) * stepLen;
  keeper.facing = Math.sign(dx);
  keeper.bob += dt * 11;
  return 'walking';
}
