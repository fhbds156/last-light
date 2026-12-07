// The Last Light — every painted pixel: the three scenes, the keeper, Old
// Tomas, the steamer, the inventory strip, the dialogue box, the HUD, and
// the title and ending screens. All art is procedural canvas paint — no
// external images, so the game is a handful of files that load offline.

import { DIALOGUE, ITEMS, PALETTE, STRIP, VIEW } from './config.js';

/** Wrap `text` to lines that fit `maxWidth` on `ctx`. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.6, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 430);
  for (const s of world.stars) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(world.time * 0.7 + s.phase));
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#e8ecff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // The moon, and its road on the water.
  const mg = ctx.createRadialGradient(1080, 110, 8, 1080, 110, 90);
  mg.addColorStop(0, 'rgba(244, 234, 208, 0.9)');
  mg.addColorStop(0.35, 'rgba(244, 234, 208, 0.25)');
  mg.addColorStop(1, 'rgba(244, 234, 208, 0)');
  ctx.fillStyle = mg;
  ctx.fillRect(980, 10, 200, 200);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(1080, 110, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 180, 150, 0.5)';
  ctx.beginPath();
  ctx.arc(1068, 100, 7, 0, Math.PI * 2);
  ctx.arc(1092, 122, 5, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, world) {
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 380, VIEW.width, 190);
  // Moonlight on the water.
  ctx.fillStyle = 'rgba(244, 234, 208, 0.12)';
  for (let i = 0; i < 7; i += 1) {
    const w = 120 - i * 10;
    ctx.fillRect(1080 - w / 2, 392 + i * 22, w, 3);
  }
  // Slow rollers.
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = 410 + row * 38;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const yy = y + Math.sin(x * 0.02 + world.time * 0.8 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The rocks the steamer is headed for, far right.
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(930, 570);
  ctx.lineTo(960, 420);
  ctx.lineTo(1010, 380);
  ctx.lineTo(1060, 430);
  ctx.lineTo(1100, 570);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(230, 240, 255, 0.5)';
  ctx.beginPath();
  ctx.moveTo(1000, 396);
  ctx.lineTo(1012, 380);
  ctx.lineTo(1024, 398);
  ctx.lineTo(1010, 406);
  ctx.closePath();
  ctx.fill();
}

/** The steamer's shape, drawn at the origin: hull, funnel, mast, one faint porthole. */
function drawShipShape(ctx) {
  ctx.fillStyle = '#0a0d16';
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(70, 0);
  ctx.lineTo(52, 22);
  ctx.lineTo(-52, 22);
  ctx.closePath();
  ctx.fill();
  // Funnel and mast, no lights: she is running dark.
  ctx.fillRect(-18, -34, 14, 34);
  ctx.fillRect(28, -52, 4, 52);
  ctx.strokeStyle = '#0a0d16';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, -52);
  ctx.lineTo(58, -30);
  ctx.stroke();
  // One faint porthole — someone aboard is awake.
  ctx.fillStyle = 'rgba(255, 200, 120, 0.65)';
  ctx.beginPath();
  ctx.arc(8, 8, 3, 0, Math.PI * 2);
  ctx.fill();
}

function steamer(ctx, world) {
  ctx.save();
  ctx.translate(world.shipX, 330);
  drawShipShape(ctx);
  ctx.restore();
}

function gull(ctx, world) {
  const x = 700 + Math.sin(world.gullT * 0.16) * 190;
  const y = 168 + Math.sin(world.gullT * 0.55) * 22;
  const flap = Math.sin(world.gullT * 6) * 10;
  ctx.strokeStyle = '#f2f4ff';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - flap);
  ctx.quadraticCurveTo(x - 4, y + 4, x, y);
  ctx.quadraticCurveTo(x + 4, y + 4, x + 16, y - flap);
  ctx.stroke();
}

function lighthouseTower(ctx, world, lit) {
  // The tower, right of the path: white with red bands, gallery and lamp room.
  const x = 1010;
  ctx.fillStyle = PALETTE.tower;
  ctx.beginPath();
  ctx.moveTo(x, 560);
  ctx.lineTo(x + 28, 170);
  ctx.lineTo(x + 92, 170);
  ctx.lineTo(x + 120, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerBand;
  ctx.beginPath();
  ctx.moveTo(x + 8, 470);
  ctx.lineTo(x + 34, 250);
  ctx.lineTo(x + 86, 250);
  ctx.lineTo(x + 112, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerBand;
  ctx.beginPath();
  ctx.moveTo(x + 18, 330);
  ctx.lineTo(x + 30, 210);
  ctx.lineTo(x + 90, 210);
  ctx.lineTo(x + 102, 330);
  ctx.closePath();
  ctx.fill();
  // Gallery railing and lamp room glass.
  ctx.fillStyle = '#1c2438';
  ctx.fillRect(x + 22, 150, 76, 22);
  ctx.fillStyle = lit ? 'rgba(255, 220, 130, 0.95)' : PALETTE.glass;
  ctx.fillRect(x + 30, 118, 60, 34);
  ctx.strokeStyle = '#1c2438';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 30, 118, 60, 34);
  ctx.beginPath();
  ctx.moveTo(x + 50, 118);
  ctx.lineTo(x + 50, 152);
  ctx.moveTo(x + 70, 118);
  ctx.lineTo(x + 70, 152);
  ctx.stroke();
  // Roof cap.
  ctx.fillStyle = '#1c2438';
  ctx.beginPath();
  ctx.moveTo(x + 24, 118);
  ctx.lineTo(x + 60, 92);
  ctx.lineTo(x + 96, 118);
  ctx.closePath();
  ctx.fill();
  // The door at the tower's foot.
  ctx.fillStyle = '#2c2118';
  roundRect(ctx, x + 34, 478, 52, 82, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 78, 520, 4, 0, Math.PI * 2);
  ctx.fill();
  // The brass key on its hook, until the keeper takes it.
  if (!world.flags.hasKey) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x - 22, 424, 7, 0, Math.PI * 2);
    ctx.moveTo(x - 22, 431);
    ctx.lineTo(x - 22, 452);
    ctx.moveTo(x - 22, 444);
    ctx.lineTo(x - 14, 444);
    ctx.moveTo(x - 22, 450);
    ctx.lineTo(x - 14, 450);
    ctx.stroke();
  }
  if (lit) {
    const beam = ctx.createLinearGradient(x + 60, 135, x - 420, 60);
    beam.addColorStop(0, 'rgba(255, 236, 170, 0.5)');
    beam.addColorStop(1, 'rgba(255, 236, 170, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + 30, 128);
    ctx.lineTo(x - 420, 40);
    ctx.lineTo(x - 420, 150);
    ctx.lineTo(x + 30, 146);
    ctx.closePath();
    ctx.fill();
  }
}

function tomasAndBoat(ctx, world) {
  const x = 235;
  const y = 520;
  const bob = Math.sin(world.time * 1.1) * 3;
  // The rowboat.
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.moveTo(x - 62, y - 6 + bob);
  ctx.quadraticCurveTo(x, y + 22 + bob, x + 62, y - 6 + bob);
  ctx.lineTo(x + 48, y - 14 + bob);
  ctx.lineTo(x - 48, y - 14 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 48, y - 16 + bob, 96, 5);
  // Old Tomas: cap, white beard, coat, one oar shipped.
  ctx.fillStyle = '#2e3d55';
  ctx.beginPath();
  ctx.arc(x - 12, y - 46 + bob, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(x - 12, y - 34 + bob, 9, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#3d2f1e';
  ctx.beginPath();
  ctx.arc(x - 12, y - 52 + bob, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 26, y - 54 + bob, 28, 5);
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(x - 34, y - 30 + bob, 44, 22);
  ctx.strokeStyle = '#6b4c2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 30 + bob);
  ctx.lineTo(x + 78, y - 78 + bob);
  ctx.stroke();
}

function cliffFloor(ctx, world) {
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 720);
  ctx.lineTo(VIEW.width, 720);
  ctx.lineTo(VIEW.width, 560);
  ctx.lineTo(880, 560);
  ctx.quadraticCurveTo(700, 540, 520, 560);
  ctx.quadraticCurveTo(300, 580, 0, 560);
  ctx.closePath();
  ctx.fill();
  // The path to the door.
  ctx.fillStyle = '#4a4238';
  ctx.beginPath();
  ctx.moveTo(560, 560);
  ctx.quadraticCurveTo(800, 600, 1040, 570);
  ctx.lineTo(1040, 620);
  ctx.quadraticCurveTo(800, 650, 560, 610);
  ctx.closePath();
  ctx.fill();
  // Grass tufts on the cliff edge.
  ctx.strokeStyle = PALETTE.grass;
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i += 1) {
    const x = 30 + i * 68 + (i % 3) * 12;
    ctx.beginPath();
    ctx.moveTo(x, 566);
    ctx.lineTo(x - 5, 548);
    ctx.moveTo(x, 566);
    ctx.lineTo(x + 4, 546);
    ctx.stroke();
  }
}

function paintCliff(ctx, world) {
  sky(ctx, world);
  sea(ctx, world);
  steamer(ctx, world);
  gull(ctx, world);
  cliffFloor(ctx, world);
  lighthouseTower(ctx, world, world.flags.lampLit);
  tomasAndBoat(ctx, world);
}

// ---- workshop ----

function paintWorkshop(ctx, world) {
  // Wooden walls, warm from the bench lamp.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#3a2817');
  g.addColorStop(1, '#241a10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  // Warm lamplight.
  const warm = ctx.createRadialGradient(640, 300, 40, 640, 300, 620);
  warm.addColorStop(0, 'rgba(255, 190, 110, 0.20)');
  warm.addColorStop(1, 'rgba(255, 190, 110, 0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // The round window: night sea outside.
  ctx.fillStyle = '#0d1f38';
  ctx.beginPath();
  ctx.arc(480, 218, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(480, 218, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(480, 166);
  ctx.lineTo(480, 270);
  ctx.moveTo(428, 218);
  ctx.lineTo(532, 218);
  ctx.stroke();
  // Shelves with jars, and the oil can until it is taken.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(180, 340, 260, 12);
  ctx.fillRect(180, 430, 260, 12);
  ctx.fillStyle = '#7a9db5';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(200 + i * 52, 296, 30, 44);
  }
  ctx.fillStyle = '#8a6d4a';
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(210 + i * 60, 388, 34, 42);
  }
  if (!world.flags.hasOil) drawOilCan(ctx, 300, 330, 1);
  // The bench, the wrench, the logbook, the drawer.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(520, 440, 420, 18);
  ctx.fillRect(540, 458, 14, 90);
  ctx.fillRect(900, 458, 14, 90);
  if (!world.flags.hasWrench) drawWrench(ctx, 615, 428, 1);
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(765, 424);
  ctx.rotate(-0.06);
  ctx.fillRect(-32, -22, 64, 44);
  ctx.strokeStyle = '#8a6d4a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-24, -12 + i * 11);
    ctx.lineTo(24, -12 + i * 11);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(860, 420, 100, 84);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.strokeRect(860, 420, 100, 84);
  if (!world.flags.hasMatches) drawMatches(ctx, 905, 428, 1);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(910, 462, 5, 0, Math.PI * 2);
  ctx.fill();
  // The stairs up, right; the door out, left.
  ctx.fillStyle = '#171008';
  ctx.beginPath();
  ctx.moveTo(1100, 560);
  ctx.lineTo(1230, 560);
  ctx.lineTo(1230, 300);
  ctx.lineTo(1100, 380);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4c2f';
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1112 + i * 8, 540 - i * 34);
    ctx.lineTo(1230, 540 - i * 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c2118';
  roundRect(ctx, 40, 420, 96, 140, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(122, 492, 5, 0, Math.PI * 2);
  ctx.fill();
  // Floor.
  ctx.fillStyle = '#2a1d11';
  ctx.fillRect(0, 560, VIEW.width, 84);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let x = 0; x < VIEW.width; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x, 644);
    ctx.stroke();
  }
}

// ---- lamp room ----

function paintLampRoom(ctx, world) {
  // Round room: dark brass walls, glass panels all around.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#101623');
  g.addColorStop(1, '#0a0d16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (let i = 0; i < 7; i += 1) {
    const x = 60 + i * 180;
    ctx.fillStyle = 'rgba(159, 198, 232, 0.10)';
    ctx.fillRect(x, 90, 150, 300);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 5;
    ctx.strokeRect(x, 90, 150, 300);
  }
  // The sea through the glass, and the steamer, closer now.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(70, 300, 220, 90);
  const shipX = 120 + (world.time / 360) * 130;
  ctx.fillStyle = '#0a0d16';
  ctx.fillRect(shipX, 330, 60, 12);
  ctx.fillRect(shipX + 18, 316, 8, 14);
  // The great Fresnel lens.
  const lensX = 640;
  const lensY = 285;
  ctx.fillStyle = world.flags.lampLit ? 'rgba(255, 220, 130, 0.95)' : 'rgba(159, 198, 232, 0.28)';
  ctx.beginPath();
  ctx.arc(lensX, lensY, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(lensX, lensY, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.7)';
  ctx.lineWidth = 3;
  for (let r = 24; r < 92; r += 22) {
    ctx.beginPath();
    ctx.arc(lensX, lensY, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(lensX + Math.cos(ang) * 24, lensY + Math.sin(ang) * 24);
    ctx.lineTo(lensX + Math.cos(ang) * 90, lensY + Math.sin(ang) * 90);
    ctx.stroke();
  }
  // The lamp beneath the lens.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lensX - 46, 392, 92, 16);
  ctx.fillStyle = world.flags.lampFilled ? '#3d5a78' : '#22303f';
  ctx.beginPath();
  ctx.moveTo(lensX - 30, 408);
  ctx.lineTo(lensX + 30, 408);
  ctx.lineTo(lensX + 18, 448);
  ctx.lineTo(lensX - 18, 448);
  ctx.closePath();
  ctx.fill();
  if (world.flags.lampLit || world.pendingEnd > 0) {
    const flame = ctx.createRadialGradient(lensX, 380, 4, lensX, 380, 60);
    flame.addColorStop(0, 'rgba(255, 240, 180, 0.95)');
    flame.addColorStop(0.4, 'rgba(255, 180, 80, 0.55)');
    flame.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = flame;
    ctx.fillRect(lensX - 70, 310, 140, 140);
    ctx.fillStyle = '#fff2c0';
    ctx.beginPath();
    ctx.ellipse(lensX, 384, 8, 16 + Math.sin(world.time * 9) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The crank wheel, right.
  ctx.save();
  ctx.translate(905, 478);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  const spin = world.flags.crankFixed ? world.time * 0.6 : 0;
  for (let a = 0; a < 4; a += 1) {
    const ang = (a / 4) * Math.PI * 2 + spin;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(ang) * 44, Math.sin(ang) * 44);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (!world.flags.crankFixed) {
    ctx.fillStyle = 'rgba(232, 120, 60, 0.9)';
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('JAMMED', 905, 420);
  }
  // The stairs down, left.
  ctx.fillStyle = '#171008';
  ctx.beginPath();
  ctx.moveTo(40, 560);
  ctx.lineTo(180, 560);
  ctx.lineTo(180, 380);
  ctx.lineTo(40, 460);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4c2f';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(52 + i * 8, 540 - i * 34);
    ctx.lineTo(180, 540 - i * 34);
    ctx.stroke();
  }
  // Floor.
  ctx.fillStyle = '#1a1410';
  ctx.fillRect(0, 560, VIEW.width, 84);
  // The beam, turning, once the lamp is lit.
  if (world.flags.lampLit || world.pendingEnd > 0) {
    const a = world.beamAngle;
    const bx = lensX + Math.cos(a) * 60;
    const by = lensY + Math.sin(a) * 30;
    const beam = ctx.createLinearGradient(lensX, lensY, bx + Math.cos(a) * 640, by + Math.sin(a) * 320);
    beam.addColorStop(0, 'rgba(255, 236, 170, 0.5)');
    beam.addColorStop(1, 'rgba(255, 236, 170, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lensX, lensY - 20);
    ctx.lineTo(bx + Math.cos(a) * 640 - Math.sin(a) * 90, by + Math.sin(a) * 320 + Math.cos(a) * 90);
    ctx.lineTo(bx + Math.cos(a) * 640 + Math.sin(a) * 90, by + Math.sin(a) * 320 - Math.cos(a) * 90);
    ctx.lineTo(lensX, lensY + 20);
    ctx.closePath();
    ctx.fill();
  }
  // Flare sparks.
  for (const p of world.particles) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---- the keeper ----

function paintKeeper(ctx, world) {
  const k = world.keeper;
  const y = world.floorY;
  const bob = k.walking ? Math.abs(Math.sin(k.bob)) * 4 : 0;
  // Lantern light around him.
  const glow = ctx.createRadialGradient(k.x, y - 46, 6, k.x, y - 46, 130);
  glow.addColorStop(0, 'rgba(255, 179, 71, 0.22)');
  glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(k.x - 140, y - 190, 280, 280);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(k.x, y + 2, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(k.x, y - bob);
  ctx.scale(k.facing, 1);
  // Coat.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-13, -58);
  ctx.lineTo(13, -58);
  ctx.lineTo(17, -4);
  ctx.lineTo(-17, -4);
  ctx.closePath();
  ctx.fill();
  // Belt and buttons.
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(-13, -30, 26, 5);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-2, -30, 5, 5);
  // Head, cap, beard.
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.beginPath();
  ctx.arc(2, -70, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(4, -62, 7, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#2e3d55';
  ctx.beginPath();
  ctx.arc(2, -74, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-10, -76, 24, 4);
  // The lantern in his hand.
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -44);
  ctx.lineTo(26, -34);
  ctx.stroke();
  ctx.fillStyle = PALETTE.lantern;
  ctx.beginPath();
  ctx.arc(28, -28, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, -36, 12, 16);
  ctx.restore();
}

// ---- item icons ----

export function drawKey(ctx, x, y, s) {
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(x - 8 * s, y, 6 * s, 0, Math.PI * 2);
  ctx.moveTo(x - 2 * s, y);
  ctx.lineTo(x + 12 * s, y);
  ctx.moveTo(x + 7 * s, y);
  ctx.lineTo(x + 7 * s, y + 6 * s);
  ctx.moveTo(x + 12 * s, y);
  ctx.lineTo(x + 12 * s, y + 6 * s);
  ctx.stroke();
}

export function drawOilCan(ctx, x, y, s) {
  ctx.fillStyle = '#5a6b7a';
  ctx.fillRect(x - 14 * s, y - 6 * s, 28 * s, 22 * s);
  ctx.beginPath();
  ctx.moveTo(x + 10 * s, y - 2 * s);
  ctx.lineTo(x + 22 * s, y - 12 * s);
  ctx.lineTo(x + 26 * s, y - 8 * s);
  ctx.lineTo(x + 14 * s, y + 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3d4a56';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(x - 2 * s, y - 6 * s, 8 * s, Math.PI, 0);
  ctx.stroke();
}

export function drawWrench(ctx, x, y, s) {
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y + 12 * s);
  ctx.lineTo(x + 8 * s, y - 8 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 12 * s, y - 12 * s, 8 * s, -0.6, 2.2);
  ctx.stroke();
}

export function drawMatches(ctx, x, y, s) {
  ctx.fillStyle = '#a03d2e';
  ctx.fillRect(x - 14 * s, y - 8 * s, 28 * s, 18 * s);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x - 14 * s, y - 8 * s, 28 * s, 6 * s);
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 2 * s;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 8 * s, y + 2 * s);
    ctx.lineTo(x + i * 8 * s, y + 12 * s);
    ctx.stroke();
  }
}

function drawItemIcon(ctx, id, x, y, s) {
  if (id === 'key') drawKey(ctx, x, y, s);
  else if (id === 'oil') drawOilCan(ctx, x, y, s);
  else if (id === 'wrench') drawWrench(ctx, x, y, s);
  else if (id === 'matches') drawMatches(ctx, x, y, s);
}

// ---- HUD, inventory, dialogue, cursor ----

function paintHud(ctx, world) {
  ctx.fillStyle = 'rgba(8, 10, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, 46);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '600 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(world.sceneName, 18, 29);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(242, 232, 213, 0.75)';
  ctx.textAlign = 'center';
  ctx.fillText(world.objective(), VIEW.width / 2, 28);
  const left = world.timeLeft;
  const mm = Math.floor(left / 60);
  const ss = Math.floor(left % 60).toString().padStart(2, '0');
  ctx.textAlign = 'right';
  ctx.fillStyle = left < 60 ? '#ff7a5c' : PALETTE.paper;
  ctx.font = '600 17px Georgia, serif';
  ctx.fillText(`SHIP ${mm}:${ss}`, VIEW.width - 18, 29);
  ctx.textAlign = 'left';
}

function paintInventory(ctx, world, mouse) {
  ctx.fillStyle = '#14101c';
  ctx.fillRect(0, STRIP.y, VIEW.width, STRIP.height);
  ctx.fillStyle = 'rgba(201, 162, 39, 0.5)';
  ctx.fillRect(0, STRIP.y, VIEW.width, 2);
  ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('PACK', 24, STRIP.y + 32);
  ctx.fillText('click an object, then click where to use it', 24, STRIP.y + 54);
  for (let i = 0; i < 4; i += 1) {
    const x = 484 + i * 80;
    const y = STRIP.y + 10;
    const item = world.inventory[i];
    ctx.fillStyle = item ? '#241d33' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, x, y, 72, 56, 8);
    ctx.fill();
    ctx.strokeStyle = world.selected === item && item ? PALETTE.gold : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = world.selected === item && item ? 3 : 1;
    roundRect(ctx, x, y, 72, 56, 8);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, x + 36, y + 22, 1);
      ctx.fillStyle = PALETTE.paper;
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].name, x + 36, y + 48);
    }
  }
  ctx.textAlign = 'left';
}

function paintDialogue(ctx, world) {
  const d = world.dialogue;
  if (!d) return;
  const [speaker, text] = d.lines[d.index];
  const box = DIALOGUE;
  ctx.fillStyle = 'rgba(10, 12, 22, 0.88)';
  roundRect(ctx, box.x, box.y, box.width, box.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.width, box.height, 10);
  ctx.stroke();
  let ty = box.y + 30;
  if (speaker) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '600 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(speaker, box.x + 24, ty);
    ty += 8;
  }
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, text, box.width - 48);
  for (const line of lines) {
    ty += 26;
    ctx.fillText(line, box.x + 24, ty);
  }
  ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(d.index + 1 < d.lines.length ? 'click to continue ▼' : 'click to close ✕', box.x + box.width - 18, box.y + box.height - 12);
  ctx.textAlign = 'left';
}

function paintHover(ctx, world, mouse) {
  if (!mouse) return;
  const h = world.hover;
  if (h) {
    const pulse = 1 + Math.sin(world.time * 4) * 0.12;
    ctx.strokeStyle = 'rgba(232, 194, 90, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * pulse, 0, Math.PI * 2);
    ctx.stroke();
    const label = world.selected ? `Use ${ITEMS[world.selected].name} on ${h.label.replace(/^(Look at|Talk to|Take|Go|Climb|Read) /, '').toLowerCase()}` : h.label;
    ctx.font = '600 15px Georgia, serif';
    const w = ctx.measureText(label).width + 24;
    const lx = Math.max(8, Math.min(VIEW.width - w - 8, mouse.x + 16));
    const ly = Math.max(50, mouse.y - 34);
    ctx.fillStyle = 'rgba(10, 12, 22, 0.9)';
    roundRect(ctx, lx, ly, w, 28, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'left';
    ctx.fillText(label, lx + 12, ly + 19);
  } else if (world.selected) {
    ctx.font = '600 15px Georgia, serif';
    const label = `${ITEMS[world.selected].name} — click something to use it (click the pack to put it away)`;
    const w = ctx.measureText(label).width + 24;
    const lx = Math.max(8, Math.min(VIEW.width - w - 8, mouse.x + 16));
    const ly = Math.max(50, mouse.y - 34);
    ctx.fillStyle = 'rgba(10, 12, 22, 0.9)';
    roundRect(ctx, lx, ly, w, 28, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.paper;
    ctx.textAlign = 'left';
    ctx.fillText(label, lx + 12, ly + 19);
  }
}

// ---- title and ending screens ----

function paintTitle(ctx, world) {
  paintCliff(ctx, world);
  ctx.fillStyle = 'rgba(5, 7, 15, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '600 64px Georgia, serif';
  ctx.fillText('THE LAST LIGHT', VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A lighthouse keeper’s final night', VIEW.width / 2, 292);
  ctx.fillStyle = 'rgba(242, 232, 213, 0.85)';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('The lamp is dark. A steamer is bearing down on the rocks.', VIEW.width / 2, 350);
  ctx.fillText('Fill the lamp. Free the crank. Strike the match.', VIEW.width / 2, 378);
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 2.4);
  ctx.globalAlpha = pulse;
  ctx.font = '600 20px Georgia, serif';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('— Click to begin —', VIEW.width / 2, 450);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click to walk · Click things to look, take and talk · Click an object in your pack, then click where to use it', VIEW.width / 2, 500);
  ctx.textAlign = 'left';
}

function paintEnd(ctx, world) {
  if (world.ending === 'lit') {
    // The beam turns over a dark sea; the steamer, lit now, turns away.
    ctx.fillStyle = '#070a18';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    sky(ctx, world);
    sea(ctx, world);
    // The tower on the rocks, right, lamp burning.
    const x = 1060;
    ctx.fillStyle = PALETTE.tower;
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x + 24, 200);
    ctx.lineTo(x + 76, 200);
    ctx.lineTo(x + 100, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.towerBand;
    ctx.fillRect(x + 12, 380, 76, 60);
    ctx.fillStyle = 'rgba(255, 220, 130, 0.95)';
    ctx.fillRect(x + 30, 168, 40, 32);
    ctx.strokeStyle = '#1c2438';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 30, 168, 40, 32);
    ctx.fillStyle = '#1c2438';
    ctx.beginPath();
    ctx.moveTo(x + 24, 168);
    ctx.lineTo(x + 50, 146);
    ctx.lineTo(x + 76, 168);
    ctx.closePath();
    ctx.fill();
    // The beam, turning slowly.
    const a = world.beamAngle;
    const beam = ctx.createLinearGradient(x + 50, 184, x + 50 + Math.cos(a) * 700, 184 + Math.sin(a) * 350);
    beam.addColorStop(0, 'rgba(255, 236, 170, 0.5)');
    beam.addColorStop(1, 'rgba(255, 236, 170, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + 50, 170);
    ctx.lineTo(x + 50 + Math.cos(a) * 700 - Math.sin(a) * 70, 184 + Math.sin(a) * 350 + Math.cos(a) * 70);
    ctx.lineTo(x + 50 + Math.cos(a) * 700 + Math.sin(a) * 70, 184 + Math.sin(a) * 350 - Math.cos(a) * 70);
    ctx.lineTo(x + 50, 198);
    ctx.closePath();
    ctx.fill();
    // The steamer, turning away.
    ctx.save();
    ctx.translate(420, 340);
    ctx.rotate(0.45);
    drawShipShape(ctx);
    ctx.restore();
    ctx.fillStyle = 'rgba(5, 7, 15, 0.35)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.paper;
    ctx.font = '600 56px Georgia, serif';
    ctx.fillText('THE LIGHT IS LIT', VIEW.width / 2, 220);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('The steamer turns away from the rocks, and the sea can wait one more night.', VIEW.width / 2, 264);
  } else {
    ctx.fillStyle = '#05060d';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    sky(ctx, world);
    sea(ctx, world);
    ctx.save();
    ctx.translate(880, 400);
    ctx.rotate(0.4);
    drawShipShape(ctx);
    ctx.restore();
    ctx.fillStyle = 'rgba(5, 6, 13, 0.5)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9a7a';
    ctx.font = '600 56px Georgia, serif';
    ctx.fillText('TOO LATE', VIEW.width / 2, 220);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('The steamer struck the reef in the dark. The light never came.', VIEW.width / 2, 264);
  }
  const used = Math.floor(world.time);
  const mm = Math.floor(used / 60);
  const ss = (used % 60).toString().padStart(2, '0');
  ctx.fillStyle = 'rgba(242, 232, 213, 0.85)';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`Puzzles solved: ${world.solved} of 4 · Time: ${mm}:${ss}`, VIEW.width / 2, 320);
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 2.4);
  ctx.globalAlpha = pulse;
  ctx.font = '600 20px Georgia, serif';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('— Click to play again —', VIEW.width / 2, 400);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// ---- the frame ----

/** Draw one frame of the game. `mouse` is {x, y} in canvas pixels, or null. */
export function render(ctx, world, mouse) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === 'title') {
    paintTitle(ctx, world);
    return;
  }
  if (world.screen === 'end') {
    paintEnd(ctx, world);
    return;
  }
  if (world.scene === 'cliff') paintCliff(ctx, world);
  else if (world.scene === 'workshop') paintWorkshop(ctx, world);
  else paintLampRoom(ctx, world);
  paintKeeper(ctx, world);
  paintHud(ctx, world);
  paintInventory(ctx, world, mouse);
  paintDialogue(ctx, world);
  paintHover(ctx, world, mouse);
}
