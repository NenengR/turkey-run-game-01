// The farmyard Gus runs through: scrolling autumn scenery, hay bales, fences and
// the dreaded oven, plus corn to grab. Everything is drawn procedurally.

import { GROUND_Y } from './turkey.js';

const WORLD_LENGTH_M = 1200;

export class World {
  constructor() {
    this.distance = 0;
    this.speed = 260;
    this.obstacles = [];
    this.corns = [];
    this.knives = [];
    this.spawnTimer = 0.9;
    this.cornTimer = 0.6;
    this.scroll = 0;
    this.pumpkins = [];
    for (let i = 0; i < 14; i++) {
      this.pumpkins.push({ x: Math.random() * 1400, size: 14 + Math.random() * 12 });
    }
  }

  get progress() {
    return Math.min(1, this.distance / WORLD_LENGTH_M);
  }

  get escaped() {
    return this.distance >= WORLD_LENGTH_M;
  }

  reset() {
    this.distance = 0;
    this.speed = 260;
    this.obstacles = [];
    this.corns = [];
    this.knives = [];
    this.spawnTimer = 0.9;
    this.cornTimer = 0.6;
  }

  // Preset a lively mid-run scene for screenshots and quick tests.
  presetRun() {
    this.distance = 320;
    this.speed = 330;
    this.obstacles = [
      { kind: 'hay', x: 700, y: GROUND_Y, width: 74, height: 56 },
      { kind: 'fence', x: 980, y: GROUND_Y, width: 60, height: 84 },
      { kind: 'oven', x: 1180, y: GROUND_Y, width: 96, height: 96 },
    ];
    this.corns = [
      { x: 520, y: GROUND_Y - 60, taken: false },
      { x: 580, y: GROUND_Y - 60, taken: false },
      { x: 860, y: GROUND_Y - 120, taken: false },
    ];
    this.knives = [{ x: 640, y: 480, vx: 420, vy: -120, spin: 0.6, width: 44, height: 12 }];
  }

  spawnObstacle() {
    const roll = Math.random();
    const x = 1320;
    if (this.distance < 150) {
      this.obstacles.push({ kind: 'hay', x, y: GROUND_Y, width: 74, height: 56 });
    } else if (roll < 0.42) {
      this.obstacles.push({ kind: 'hay', x, y: GROUND_Y, width: 74, height: 56 });
    } else if (roll < 0.72) {
      this.obstacles.push({ kind: 'fence', x, y: GROUND_Y, width: 60, height: 84 });
    } else {
      this.obstacles.push({ kind: 'oven', x, y: GROUND_Y, width: 96, height: 96 });
    }
  }

  spawnCorn() {
    const y = Math.random() < 0.5 ? GROUND_Y - 60 : GROUND_Y - 130;
    this.corns.push({ x: 1320, y, taken: false });
    if (Math.random() < 0.5) this.corns.push({ x: 1370, y, taken: false });
  }

  update(dt) {
    this.speed = Math.min(520, 260 + this.distance * 0.22);
    const move = this.speed * dt;
    this.scroll += move;
    this.distance += move / 50;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnObstacle();
      this.spawnTimer = 1.05 + Math.random() * 0.8 - Math.min(0.35, this.distance * 0.0002);
    }
    this.cornTimer -= dt;
    if (this.cornTimer <= 0) {
      this.spawnCorn();
      this.cornTimer = 1.4 + Math.random() * 1.2;
    }

    for (const o of this.obstacles) o.x -= move;
    for (const c of this.corns) c.x -= move;
    for (const k of this.knives) {
      k.x += k.vx * dt;
      k.vy += 900 * dt;
      k.y += k.vy * dt;
      k.spin += dt * 14;
    }
    this.obstacles = this.obstacles.filter((o) => o.x > -160);
    this.corns = this.corns.filter((c) => c.x > -40 && !c.taken);
    this.knives = this.knives.filter((k) => k.x < 1360 && k.y < 740);
  }

  // Returns 'stumble' when Gus hits something solid, or null.
  checkHits(turkey) {
    const tLeft = turkey.x - 26;
    const tRight = turkey.x + 26;
    const tTop = turkey.y - turkey.hitHeight;
    const tBottom = turkey.y;
    for (const o of this.obstacles) {
      const oLeft = o.x;
      const oRight = o.x + o.width;
      const oTop = o.y - o.height;
      if (tRight > oLeft + 8 && tLeft < oRight - 8 && tBottom > oTop + 10) {
        return 'stumble';
      }
    }
    for (const k of this.knives) {
      const kLeft = k.x - 22;
      const kRight = k.x + 22;
      const kTop = k.y - 8;
      const kBottom = k.y + 8;
      if (tRight > kLeft && tLeft < kRight && tBottom > kTop && tTop < kBottom) {
        return 'stumble';
      }
    }
    return null;
  }

  checkCorn(turkey) {
    let got = 0;
    for (const c of this.corns) {
      if (!c.taken && Math.abs(c.x - turkey.x) < 42 && Math.abs(c.y - (turkey.y - 40)) < 52) {
        c.taken = true;
        got++;
      }
    }
    return got;
  }

  drawBackground(g) {
    // Autumn sky.
    const sky = g.createLinearGradient(0, 0, 0, 620);
    sky.addColorStop(0, '#f7b267');
    sky.addColorStop(0.6, '#f7c873');
    sky.addColorStop(1, '#e8905a');
    g.fillStyle = sky;
    g.fillRect(0, 0, 1280, 620);

    // Low sun.
    g.fillStyle = '#fff3c4';
    g.beginPath();
    g.arc(1080, 110, 52, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255, 243, 196, 0.35)';
    g.beginPath();
    g.arc(1080, 110, 78, 0, Math.PI * 2);
    g.fill();

    // Drifting clouds.
    g.fillStyle = 'rgba(255, 250, 235, 0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 340 - this.scroll * 0.12) % 1500 + 1500) % 1500 - 110;
      const cy = 70 + i * 42;
      g.beginPath();
      g.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2);
      g.ellipse(cx + 44, cy + 6, 44, 14, 0, 0, Math.PI * 2);
      g.fill();
    }

    // Red barn on the horizon.
    const barnX = 180 - (this.scroll * 0.25 % 1500);
    g.fillStyle = '#a33327';
    g.fillRect(barnX, 420, 190, 150);
    g.fillStyle = '#7c241b';
    g.beginPath();
    g.moveTo(barnX - 12, 424);
    g.lineTo(barnX + 95, 350);
    g.lineTo(barnX + 202, 424);
    g.closePath();
    g.fill();
    g.strokeStyle = '#f4f1de';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(barnX + 95, 470);
    g.lineTo(barnX + 95, 570);
    g.moveTo(barnX + 55, 470);
    g.lineTo(barnX + 135, 570);
    g.moveTo(barnX + 135, 470);
    g.lineTo(barnX + 55, 570);
    g.stroke();

    // Distant tree line.
    g.fillStyle = '#6b7c2e';
    for (let i = 0; i < 9; i++) {
      const tx = ((i * 190 - this.scroll * 0.4) % 1500 + 1500) % 1500 - 80;
      g.beginPath();
      g.arc(tx, 540, 52, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#7a5a2e';
      g.fillRect(tx - 6, 540, 12, 60);
      g.fillStyle = '#6b7c2e';
    }

    // Field and dirt track.
    g.fillStyle = '#8a6b2f';
    g.fillRect(0, 570, 1280, 150);
    g.fillStyle = '#c9a86a';
    g.fillRect(0, GROUND_Y, 1280, 120);
    g.fillStyle = '#b8935a';
    for (let i = 0; i < 26; i++) {
      const dx = ((i * 97 - this.scroll) % 1400 + 1400) % 1400 - 60;
      g.fillRect(dx, 648, 34, 5);
    }

    // Pumpkins dotted along the field edge.
    for (const p of this.pumpkins) {
      const px = ((p.x - this.scroll * 0.9) % 1400 + 1400) % 1400 - 60;
      g.fillStyle = '#e8862e';
      g.beginPath();
      g.ellipse(px, 592, p.size, p.size * 0.78, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#3f7a2e';
      g.fillRect(px - 2, 592 - p.size - 6, 5, 9);
    }
  }

  drawObstacles(g) {
    for (const o of this.obstacles) {
      if (o.kind === 'hay') {
        g.fillStyle = '#d9a441';
        g.beginPath();
        g.arc(o.x + 37, o.y - 28, 30, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#a87c22';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(o.x + 37, o.y - 28, 20, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.moveTo(o.x + 12, o.y - 28);
        g.lineTo(o.x + 62, o.y - 28);
        g.stroke();
      } else if (o.kind === 'fence') {
        g.fillStyle = '#7a5a2e';
        g.fillRect(o.x, o.y - 84, 10, 84);
        g.fillRect(o.x + 50, o.y - 84, 10, 84);
        g.fillRect(o.x - 6, o.y - 74, 72, 10);
        g.fillRect(o.x - 6, o.y - 44, 72, 10);
      } else if (o.kind === 'oven') {
        // The dreaded Thanksgiving oven, door glowing with heat.
        g.fillStyle = '#4a4a4a';
        g.fillRect(o.x, o.y - 96, 96, 96);
        g.fillStyle = '#2e2e2e';
        g.fillRect(o.x + 10, o.y - 86, 76, 60);
        const flicker = 0.7 + Math.random() * 0.3;
        g.fillStyle = `rgba(255, ${Math.floor(120 * flicker)}, 30, 0.9)`;
        g.beginPath();
        g.ellipse(o.x + 48, o.y - 52, 24, 16, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#c9ced6';
        g.fillRect(o.x + 30, o.y - 96, 36, 8);
        g.fillStyle = '#ffdf6b';
        g.font = 'bold 13px "Trebuchet MS", sans-serif';
        g.textAlign = 'center';
        g.fillText('OVEN', o.x + 48, o.y + 16);
      }
    }

    // Corn pickups, golden and spinning gently.
    for (const c of this.corns) {
      g.save();
      g.translate(c.x, c.y);
      g.rotate(Math.sin(c.x * 0.02) * 0.2);
      g.fillStyle = '#f4d35e';
      g.beginPath();
      g.ellipse(0, 0, 10, 18, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#e8a91c';
      for (let r = -1; r <= 1; r++) {
        g.fillRect(r * 6 - 1, -14, 2, 28);
      }
      g.fillStyle = '#3f7a2e';
      g.fillRect(-2, 16, 4, 10);
      g.restore();
    }

    // Thrown carving knives, spinning through the air.
    for (const k of this.knives) {
      g.save();
      g.translate(k.x, k.y);
      g.rotate(k.spin);
      g.fillStyle = '#c9ced6';
      g.fillRect(0, -4, 32, 8);
      g.fillStyle = '#5e3613';
      g.fillRect(-12, -4, 12, 8);
      g.restore();
    }
  }
}
