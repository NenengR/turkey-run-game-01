// Gobble Getaway: the game loop, the screens and the rules.
// Gus runs right across the farmyard. The farmer gains on every stumble; three
// stumbles and Gus is caught. Reach the forest gate at 1200 m and Gus escapes.

import { Turkey, GROUND_Y } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import {
  ensureAudio, gobble, flap, pickup, thud, alarm, dashWhoosh, fanfare, caughtJingle, click,
} from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');

const WIN_DISTANCE_M = 1200;
const MAX_LIVES = 3;

const turkey = new Turkey();
const farmer = new Farmer();
const world = new World();

let state = 'title';
let score = 0;
let lives = MAX_LIVES;
let stumbleFlash = 0;
let alarmCooldown = 0;
let lastTime = 0;
let runSeconds = 0;
let bestStreak = 0;

function resetRun() {
  turkey.x = 220;
  turkey.y = GROUND_Y;
  turkey.vy = 0;
  turkey.invuln = 0;
  turkey.dashTime = 0;
  turkey.dashCooldown = 0;
  turkey.gobblePhase = 1.6;
  farmer.x = -140;
  farmer.throwTimer = 4;
  world.reset();
  score = 0;
  lives = MAX_LIVES;
  stumbleFlash = 0;
  runSeconds = 0;
  state = 'play';
}

function startGame() {
  ensureAudio();
  gobble();
  resetRun();
}

function onStumble() {
  lives -= 1;
  turkey.stumble();
  stumbleFlash = 0.45;
  thud();
  if (lives <= 0) {
    state = 'caught';
    caughtJingle();
  }
}

function onEscape() {
  state = 'escaped';
  fanfare();
}

function update(dt) {
  if (state !== 'play') return;
  runSeconds += dt;

  const dashBoost = turkey.dashTime > 0 ? 260 : 0;
  turkey.update(dt);
  farmer.update(dt, turkey.x, world.distance, false);
  world.update(dt);

  // Extra speed while dashing.
  if (dashBoost > 0) world.distance += (dashBoost * dt) / 50;

  // Farmer throws knives once the chase is on.
  if (world.distance > 200 && farmer.wantsToThrow && farmer.x > -60) {
    world.knives.push(farmer.throwKnife());
  }

  // Corn is worth points.
  const got = world.checkCorn(turkey);
  if (got > 0) {
    score += got * 10;
    pickup();
  }

  // Hits only count while Gus is not flashing invulnerable.
  if (turkey.invuln <= 0) {
    const hit = world.checkHits(turkey);
    if (hit === 'stumble') {
      farmer.gainGround(95);
      onStumble();
    }
  }

  // The farmer catches Gus when he closes the gap.
  if (farmer.x >= turkey.x - 46 && lives > 0) {
    lives = 0;
    state = 'caught';
    caughtJingle();
  }

  // Near-miss warning when the farmer is breathing down Gus's neck.
  if (farmer.closingIn && alarmCooldown <= 0) {
    alarm();
    alarmCooldown = 2.2;
  }
  if (alarmCooldown > 0) alarmCooldown -= dt;
  if (stumbleFlash > 0) stumbleFlash -= dt;

  // Points tick up with every metre run.
  score += dt * 2;
  bestStreak = Math.max(bestStreak, Math.floor(score));

  if (world.escaped) onEscape();
}

function drawHud() {
  g.fillStyle = 'rgba(43, 26, 14, 0.78)';
  g.beginPath();
  g.roundRect(14, 12, 520, 64, 12);
  g.fill();
  g.fillStyle = '#ffe9c4';
  g.font = 'bold 24px "Trebuchet MS", sans-serif';
  g.textAlign = 'left';
  g.fillText(`SCORE ${Math.floor(score)}`, 30, 40);
  g.fillText(`DISTANCE ${Math.floor(world.distance)} m / ${WIN_DISTANCE_M} m`, 30, 66);
  g.textAlign = 'right';
  g.fillText(`LIVES ${'♥'.repeat(lives)}${'♡'.repeat(MAX_LIVES - lives)}`, 520, 40);
  g.font = 'bold 18px "Trebuchet MS", sans-serif';
  g.fillText(`FARMER ${farmer.x > -20 ? 'CLOSE!' : 'behind'}`, 520, 66);

  // Progress bar to the forest gate.
  g.fillStyle = 'rgba(43, 26, 14, 0.78)';
  g.beginPath();
  g.roundRect(560, 12, 706, 64, 12);
  g.fill();
  g.fillStyle = '#3f7a2e';
  g.beginPath();
  g.roundRect(576, 30, 674, 16, 8);
  g.fill();
  g.fillStyle = '#ffb347';
  const w = Math.max(8, 674 * world.progress);
  g.beginPath();
  g.roundRect(576, 30, w, 16, 8);
  g.fill();
  g.fillStyle = '#ffe9c4';
  g.font = 'bold 16px "Trebuchet MS", sans-serif';
  g.textAlign = 'center';
  g.fillText('FARMYARD  →  FOREST GATE', 913, 62);

  if (stumbleFlash > 0) {
    g.fillStyle = `rgba(210, 40, 30, ${stumbleFlash * 0.5})`;
    g.fillRect(0, 0, 1280, 720);
  }
  if (farmer.closingIn && state === 'play') {
    g.fillStyle = '#d23b2e';
    g.font = 'bold 30px "Trebuchet MS", sans-serif';
    g.textAlign = 'center';
    g.fillText('! HE IS RIGHT BEHIND YOU !', 640, 130);
  }
}

function drawTitle() {
  world.drawBackground(g);
  // Gus posing on the title screen.
  turkey.x = 300;
  turkey.y = GROUND_Y;
  turkey.gobblePhase = 1;
  turkey.draw(g);
  farmer.x = 1060;
  farmer.y = GROUND_Y;
  farmer.draw(g);

  g.fillStyle = 'rgba(43, 26, 14, 0.55)';
  g.fillRect(0, 0, 1280, 720);
  g.textAlign = 'center';
  g.fillStyle = '#ffb347';
  g.font = 'bold 84px "Trebuchet MS", sans-serif';
  g.fillText('GOBBLE GETAWAY', 640, 170);
  g.fillStyle = '#ffffff';
  g.font = 'bold 32px "Trebuchet MS", sans-serif';
  g.fillText('The Great Thanksgiving Escape', 640, 220);
  g.fillStyle = '#ffe9c4';
  g.font = '22px "Trebuchet MS", sans-serif';
  g.fillText('Gus the turkey is on the run. The farmer is coming, the oven is hot,', 640, 300);
  g.fillText('and the carving knives are already flying.', 640, 330);
  g.fillStyle = '#ffb347';
  g.font = 'bold 26px "Trebuchet MS", sans-serif';
  g.fillText('Press ENTER or CLICK to run  ·  Jump with UP / W / SPACE / CLICK', 640, 420);
  g.fillText('Duck with DOWN / S  ·  Dash with RIGHT / D / SHIFT', 640, 456);
  g.fillStyle = '#ffe9c4';
  g.font = '20px "Trebuchet MS", sans-serif';
  g.fillText('Grab corn for points. Three stumbles and you are dinner. Reach 1200 m to escape.', 640, 520);
  g.fillStyle = '#ffb347';
  g.font = 'bold 24px "Trebuchet MS", sans-serif';
  const blink = Math.floor(performance.now() / 500) % 2 === 0;
  if (blink) g.fillText('— CLICK OR PRESS ENTER —', 640, 600);
}

function drawEnd(escaped) {
  world.drawBackground(g);
  g.fillStyle = escaped ? 'rgba(20, 60, 20, 0.62)' : 'rgba(60, 10, 10, 0.62)';
  g.fillRect(0, 0, 1280, 720);
  g.textAlign = 'center';
  if (escaped) {
    g.fillStyle = '#a8e063';
    g.font = 'bold 76px "Trebuchet MS", sans-serif';
    g.fillText('ESCAPED!', 640, 220);
    g.fillStyle = '#ffffff';
    g.font = 'bold 32px "Trebuchet MS", sans-serif';
    g.fillText('Gus slipped through the forest gate. No Thanksgiving dinner today!', 640, 280);
    // Confetti.
    for (let i = 0; i < 60; i++) {
      const cx = (i * 211) % 1280;
      const cy = (i * 137) % 320 + 320;
      g.fillStyle = ['#ffb347', '#a8e063', '#f4d35e', '#ff6b6b'][i % 4];
      g.fillRect(cx, cy, 10, 10);
    }
  } else {
    g.fillStyle = '#ff6b6b';
    g.font = 'bold 76px "Trebuchet MS", sans-serif';
    g.fillText('CAUGHT!', 640, 220);
    g.fillStyle = '#ffffff';
    g.font = 'bold 32px "Trebuchet MS", sans-serif';
    g.fillText('Farmer Bram got his turkey. Dinner is served at six.', 640, 280);
    farmer.x = 760;
    farmer.y = GROUND_Y;
    farmer.draw(g);
    turkey.x = 560;
    turkey.y = GROUND_Y;
    turkey.draw(g);
  }
  g.fillStyle = '#ffe9c4';
  g.font = 'bold 28px "Trebuchet MS", sans-serif';
  g.fillText(`Final score ${Math.floor(score)}  ·  Distance ${Math.floor(world.distance)} m  ·  Time ${runSeconds.toFixed(1)} s`, 640, 360);
  g.fillStyle = '#ffb347';
  g.font = 'bold 26px "Trebuchet MS", sans-serif';
  g.fillText('Press R or CLICK to run again', 640, 440);
}

function draw() {
  g.clearRect(0, 0, 1280, 720);
  if (state === 'title') {
    drawTitle();
  } else if (state === 'caught') {
    drawEnd(false);
  } else if (state === 'escaped') {
    drawEnd(true);
  } else {
    world.drawBackground(g);
    world.drawObstacles(g);
    farmer.draw(g);
    turkey.draw(g);
    drawHud();
  }
}

function loop(t) {
  const dt = Math.min(0.05, (t - lastTime) / 1000 || 0.016);
  lastTime = t;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

// ---- Input: keyboard and mouse. ----
const keys = {};
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (state === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
    click();
    startGame();
  } else if ((state === 'caught' || state === 'escaped') && (e.code === 'KeyR' || e.code === 'Enter')) {
    click();
    startGame();
  } else if (state === 'play') {
    if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
      if (turkey.jump()) flap();
    }
    if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (turkey.dash()) dashWhoosh();
    }
  }
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (state === 'play') turkey.ducking = !!(keys.ArrowDown || keys.KeyS);
});
window.addEventListener('keydown', (e) => {
  if (state === 'play') turkey.ducking = !!(keys.ArrowDown || keys.KeyS);
});
canvas.addEventListener('pointerdown', () => {
  if (state === 'title') {
    startGame();
  } else if (state === 'caught' || state === 'escaped') {
    startGame();
  } else if (state === 'play') {
    if (turkey.jump()) flap();
  }
});

// ---- Screenshot scenes: ?scene=title | play | caught | escaped ----
// Each scene presets a distinct, readable moment so the screenshots show the
// title, the run in play, and both end screens of the same game. The presets
// only set starting numbers; the scenes themselves are the real game states,
// drawn by the same code the player sees (no mock screens anywhere).
function applyScene() {
  const scene = new URLSearchParams(window.location.search).get('scene') || 'title';
  if (scene === 'play') {
    resetRun();
    world.presetRun();
    score = 140;
    lives = 2;
    farmer.x = 60;
    turkey.gobblePhase = 0;
  } else if (scene === 'caught') {
    resetRun();
    state = 'caught';
    score = 260;
    world.distance = 640;
    lives = 0;
    runSeconds = 41.5;
    farmer.x = 760;
    turkey.x = 560;
  } else if (scene === 'escaped') {
    resetRun();
    state = 'escaped';
    score = 1320;
    world.distance = 1200;
    lives = 3;
    runSeconds = 58.2;
  }
}

applyScene();
requestAnimationFrame(loop);
