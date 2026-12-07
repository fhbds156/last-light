// The Last Light — input: mouse position and clicks, translated from
// screen pixels into canvas pixels, handed to the world. The cursor is the
// OS cursor; what answers back is the label the renderer draws beside it.

import { VIEW } from './config.js';

/**
 * Attach mouse handling to `canvas`. `world` answers the clicks, `onAction`
 * is called with a short name whenever the player does something, so main.js
 * can play the matching sound. Returns the live mouse position object.
 */
export function attachInput(canvas, world, onAction) {
  const mouse = { x: -100, y: -100, inside: false };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    if (world.screen === 'play' && !world.dialogue) {
      world.hover = world.hotspotAt(p.x, p.y);
    } else {
      world.hover = null;
    }
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    world.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    if (world.screen === 'play' && world.dialogue) {
      world.clickAt(p.x, p.y);
      onAction('dialogue');
      return;
    }
    const before = world.screen + '|' + world.scene + '|' + world.inventory.length;
    world.clickAt(p.x, p.y);
    const after = world.screen + '|' + world.scene + '|' + world.inventory.length;
    if (world.screen === 'play' && world.dialogue) onAction('dialogue');
    else if (before !== after) onAction('change');
    else onAction('click');
  });

  return mouse;
}
