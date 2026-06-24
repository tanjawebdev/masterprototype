/**
 * ENIAC Output Monitor — Shape Animation Engine
 * Handles particle-based shape rendering on HTML Canvas.
 */

// ============================================
// Shape Drawing Functions
// ============================================

function drawCircle(ctx, x, y, size, color, rotation) {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawSquare(ctx, x, y, size, color, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.fillRect(-size, -size, size * 2, size * 2);
  ctx.restore();
}

function drawTriangle(ctx, x, y, size, color, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.866, size * 0.5);
  ctx.lineTo(-size * 0.866, size * 0.5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawHeart(ctx, x, y, size, color, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  const s = size * 0.06;
  ctx.beginPath();
  ctx.moveTo(0, s * 5);
  ctx.bezierCurveTo(0, s * 3, -s * 5, s * 3, -s * 5, 0);
  ctx.bezierCurveTo(-s * 5, -s * 5, 0, -s * 7, 0, -s * 3);
  ctx.bezierCurveTo(0, -s * 7, s * 5, -s * 5, s * 5, 0);
  ctx.bezierCurveTo(s * 5, s * 3, 0, s * 3, 0, s * 5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

const SHAPE_DRAWERS = {
  circle: drawCircle,
  square: drawSquare,
  triangle: drawTriangle,
  heart: drawHeart,
};


// ============================================
// Particle Class
// ============================================

class Particle {
  constructor(canvasWidth, canvasHeight) {
    this.reset(canvasWidth, canvasHeight, true);
  }

  reset(canvasWidth, canvasHeight, randomize = false) {
    this.x = randomize ? Math.random() * canvasWidth : -100;
    this.y = Math.random() * canvasHeight;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
    this.baseRotation = Math.random() * Math.PI * 2;
    this.rotationOffset = Math.random() * Math.PI * 2;
    this.alpha = 0.3 + Math.random() * 0.7;
    this.sizeVariation = 0.5 + Math.random() * 1;
    this.driftPhase = Math.random() * Math.PI * 2;
    this.fadeIn = randomize ? 1 : 0;
  }

  update(speed, canvasWidth, canvasHeight, time) {
    const speedFactor = speed * 0.5;

    // Organic drift
    this.x += this.vx * speedFactor + Math.sin(time * 0.001 + this.driftPhase) * 0.3 * speedFactor;
    this.y += this.vy * speedFactor + Math.cos(time * 0.0008 + this.driftPhase) * 0.2 * speedFactor;

    // Fade in
    if (this.fadeIn < 1) {
      this.fadeIn = Math.min(1, this.fadeIn + 0.02);
    }

    // Wrap around edges with padding
    const pad = 80;
    if (this.x > canvasWidth + pad) this.x = -pad;
    if (this.x < -pad) this.x = canvasWidth + pad;
    if (this.y > canvasHeight + pad) this.y = -pad;
    if (this.y < -pad) this.y = canvasHeight + pad;
  }

  draw(ctx, shape, color, size, rotateSpeed, time) {
    const drawFn = SHAPE_DRAWERS[shape];
    if (!drawFn) return;

    const actualSize = size * this.sizeVariation;
    const rotation = this.baseRotation + (time * 0.001 * rotateSpeed) + this.rotationOffset;
    const alpha = this.alpha * this.fadeIn;

    ctx.globalAlpha = alpha;
    drawFn(ctx, this.x, this.y, actualSize, color, rotation);
    ctx.globalAlpha = 1;
  }
}


// ============================================
// Engine Class
// ============================================

export class AnimationEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.animationId = null;
    this.startTime = performance.now();

    // Configuration
    this.config = {
      color: null,
      shape: null,
      speed: 5,
      size: 5,
      amount: 12,
      rotate: 0,
    };

    // Resize handling
    this._resize = this.resize.bind(this);
    window.addEventListener('resize', this._resize);
    this.resize();

    // Start render loop
    this._animate = this.animate.bind(this);
    this.animate();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.scale(dpr, dpr);
    this.width = rect.width;
    this.height = rect.height;
  }

  setConfig(key, value) {
    this.config[key] = value;

    if (key === 'amount') {
      this.syncParticleCount(Math.round(value));
    }
  }

  syncParticleCount(target) {
    // Add particles if needed
    while (this.particles.length < target) {
      this.particles.push(new Particle(this.width, this.height));
    }
    // Remove particles if too many (fade-friendly: just pop from end)
    while (this.particles.length > target) {
      this.particles.pop();
    }
  }

  animate(timestamp) {
    this.animationId = requestAnimationFrame(this._animate);

    const time = (timestamp || performance.now()) - this.startTime;
    const { ctx, width, height, config, particles } = this;

    // Clear with fade trail for a ghosting effect
    ctx.fillStyle = 'rgba(10, 10, 10, 0.15)';
    ctx.fillRect(0, 0, width, height);

    // Don't render shapes if no color or shape is selected
    if (!config.color || !config.shape) return;

    const mappedSize = 4 + (config.size / 10) * 60;
    const mappedSpeed = config.speed;
    const mappedRotate = config.rotate;

    // Update & draw particles
    for (const p of particles) {
      p.update(mappedSpeed, width, height, time);
      p.draw(ctx, config.shape, config.color, mappedSize, mappedRotate, time);
    }
  }

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    window.removeEventListener('resize', this._resize);
  }
}
