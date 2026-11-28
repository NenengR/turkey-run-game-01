// Gus the turkey: the player. Running, jumping, ducking and dashing, all drawn
// procedurally on the canvas: brown body, fanned tail, red wattle, quick little legs.

export const GROUND_Y = 600;

export class Turkey {
  constructor() {
    this.x = 220;
    this.y = GROUND_Y;
    this.vy = 0;
    this.width = 64;
    this.height = 72;
    this.onGround = true;
    this.ducking = false;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.invuln = 0;
    this.runPhase = 0;
    this.gobblePhase = 0;
  }

  get hitHeight() {
    return this.ducking ? 40 : this.height;
  }

  jump() {
    if (this.onGround) {
      this.vy = -640;
      this.onGround = false;
      this.ducking = false;
      return true;
    }
    return false;
  }

  dash() {
    if (this.dashCooldown <= 0) {
      this.dashTime = 0.28;
      this.dashCooldown = 1.4;
      return true;
    }
    return false;
  }

  stumble() {
    this.invuln = 1.3;
    this.vy = -260;
    this.onGround = false;
  }

  update(dt) {
    this.vy += 1850 * dt;
    this.y += this.vy * dt;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
    }
    if (this.dashTime > 0) this.dashTime -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.invuln > 0) this.invuln -= dt;
    this.runPhase += dt * (this.onGround ? 14 : 6);
    if (this.gobblePhase > 0) this.gobblePhase -= dt;
  }

  draw(g) {
    const blink = this.invuln > 0 && Math.floor(this.invuln * 12) % 2 === 0;
    if (blink) return;
    const x = this.x;
    const top = this.y - this.hitHeight;
    const squash = this.ducking ? 0.62 : 1;
    g.save();
    g.translate(x, this.y);
    g.scale(1, squash);

    // Fanned tail feathers behind the body.
    g.fillStyle = '#8a5a22';
    for (let i = -2; i <= 2; i++) {
      g.save();
      g.translate(-26, -46);
      g.rotate(i * 0.34);
      g.beginPath();
      g.ellipse(0, -20, 9, 26, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#c98a3d';
      g.beginPath();
      g.ellipse(0, -38, 5, 9, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#8a5a22';
      g.restore();
    }

    // Body.
    g.fillStyle = '#7a4a1f';
    g.beginPath();
    g.ellipse(0, -34, 30, 26, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#a06a2c';
    g.beginPath();
    g.ellipse(0, -30, 22, 18, 0, 0, Math.PI * 2);
    g.fill();

    // Wing, flapping while running.
    const flap = Math.sin(this.runPhase) * 0.5;
    g.fillStyle = '#5e3613';
    g.save();
    g.translate(-4, -36);
    g.rotate(-0.5 + flap * 0.4);
    g.beginPath();
    g.ellipse(-12, 0, 16, 9, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Neck and head.
    g.fillStyle = '#8a5a22';
    g.fillRect(16, -72, 12, 34);
    g.fillStyle = '#e8b48a';
    g.beginPath();
    g.arc(24, -76, 13, 0, Math.PI * 2);
    g.fill();
    // Beak.
    g.fillStyle = '#e8862e';
    g.beginPath();
    g.moveTo(34, -80);
    g.lineTo(48, -74);
    g.lineTo(34, -70);
    g.closePath();
    g.fill();
    // Wattle.
    g.fillStyle = '#d23b2e';
    g.beginPath();
    g.ellipse(32, -64, 5, 9, 0.3, 0, Math.PI * 2);
    g.fill();
    // Eye, wide with panic.
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(27, -80, 4.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1a1a1a';
    g.beginPath();
    g.arc(28.5, -80, 2.2, 0, Math.PI * 2);
    g.fill();

    // Legs, scissoring while on the ground.
    if (this.onGround) {
      const step = Math.sin(this.runPhase) * 10;
      g.strokeStyle = '#e8862e';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(-8, -10);
      g.lineTo(-8 + step, 0);
      g.moveTo(8, -10);
      g.lineTo(8 - step, 0);
      g.stroke();
    } else {
      g.strokeStyle = '#e8862e';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(-8, -10);
      g.lineTo(-14, 2);
      g.moveTo(8, -10);
      g.lineTo(14, 2);
      g.stroke();
    }
    g.restore();

    // Dash streak.
    if (this.dashTime > 0) {
      g.fillStyle = 'rgba(255, 220, 120, 0.35)';
      g.fillRect(x - 90, top + 8, 70, 10);
      g.fillRect(x - 70, top + 26, 50, 8);
    }

    // Gobble speech bubble when the run starts.
    if (this.gobblePhase > 0) {
      g.fillStyle = '#ffffff';
      g.strokeStyle = '#7a4a1f';
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(x + 40, top - 64, 96, 34, 10);
      g.fill();
      g.stroke();
      g.fillStyle = '#7a4a1f';
      g.font = 'bold 20px "Trebuchet MS", sans-serif';
      g.textAlign = 'center';
      g.fillText('GOBBLE!', x + 88, top - 41);
    }
  }
}
