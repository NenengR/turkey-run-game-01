// Farmer Bram: the chaser. He starts off-screen to the left, gains ground every
// time Gus stumbles, drifts back when Gus runs clean, and hurls carving knives
// once the chase gets deep into the farmyard.

export class Farmer {
  constructor() {
    this.x = -140;
    this.y = 600;
    this.throwTimer = 4;
    this.runPhase = 0;
    this.grin = 0;
  }

  get closingIn() {
    return this.x > -20;
  }

  gainGround(amount) {
    this.x += amount;
    this.grin = 1.2;
  }

  update(dt, turkeyX, distance, stumbleJustHappened) {
    this.runPhase += dt * 11;
    if (this.grin > 0) this.grin -= dt;
    if (stumbleJustHappened) this.gainGround(95);
    // He never quite catches a clean runner, but he never gives up either.
    const drift = this.x < -60 ? 26 : -14;
    this.x += drift * dt;
    if (this.x > turkeyX - 46) this.x = turkeyX - 46;
    this.throwTimer -= dt;
  }

  get wantsToThrow() {
    return this.throwTimer <= 0;
  }

  throwKnife() {
    this.throwTimer = 3.4 + Math.random() * 1.6;
    return {
      x: this.x + 46,
      y: 540,
      vx: 520 + Math.random() * 90,
      vy: -160,
      spin: 0,
      width: 44,
      height: 12,
    };
  }

  draw(g) {
    if (this.x < -110) return;
    const x = this.x;
    const step = Math.sin(this.runPhase) * 9;
    g.save();
    g.translate(x, this.y);

    // Legs in denim overalls, mid-chase.
    g.strokeStyle = '#3d5a80';
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(-8, -52);
    g.lineTo(-8 + step, 0);
    g.moveTo(8, -52);
    g.lineTo(8 - step, 0);
    g.stroke();

    // Body: red checked shirt under overalls.
    g.fillStyle = '#c0392b';
    g.fillRect(-20, -96, 40, 48);
    g.fillStyle = '#3d5a80';
    g.fillRect(-20, -72, 40, 26);
    g.fillStyle = '#f4d35e';
    g.fillRect(-14, -72, 6, 12);
    g.fillRect(8, -72, 6, 12);

    // Arms pumping, one hand gripping a carving knife.
    g.strokeStyle = '#e8b48a';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(-16, -88);
    g.lineTo(-30 + step * 0.5, -58);
    g.moveTo(16, -88);
    g.lineTo(34, -66);
    g.stroke();
    // The knife in his raised hand.
    g.save();
    g.translate(36, -72);
    g.rotate(-0.7);
    g.fillStyle = '#c9ced6';
    g.fillRect(0, -4, 34, 7);
    g.fillStyle = '#5e3613';
    g.fillRect(-12, -4, 12, 7);
    g.restore();

    // Head with beard and straw hat.
    g.fillStyle = '#e8b48a';
    g.beginPath();
    g.arc(0, -112, 16, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e8e0c8';
    g.beginPath();
    g.arc(0, -100, 12, 0, Math.PI);
    g.fill();
    // Straw hat.
    g.fillStyle = '#e3c565';
    g.beginPath();
    g.ellipse(0, -124, 30, 7, 0, 0, Math.PI * 2);
    g.fill();
    g.fillRect(-16, -140, 32, 16);
    // Eyes fixed on the turkey.
    g.fillStyle = '#1a1a1a';
    g.beginPath();
    g.arc(6, -114, 2.4, 0, Math.PI * 2);
    g.fill();
    // Grin when he gains ground.
    if (this.grin > 0) {
      g.strokeStyle = '#7a2e1d';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(4, -104, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
    }
    g.restore();
  }
}
