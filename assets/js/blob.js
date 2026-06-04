/* ================================================
   STARTIQOS.AI — Blob Canvas Engine
================================================ */
(function () {
  'use strict';

  class BlobCanvas {
    constructor(canvasId, options = {}) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx  = this.canvas.getContext('2d');
      this.opts = Object.assign({ colors:['#ff2d6b','#ff6b95','#be185d'], opacity:0.16, count:3, speed:0.004 }, options);
      this.t    = 0;
      this.blobs = [];
      this.running = true;
      this.resize();
      this.initBlobs();
      this.animate();
      window.addEventListener('resize', () => { this.resize(); this.initBlobs(); });
      document.addEventListener('visibilitychange', () => { this.running = !document.hidden; if (this.running) this.animate(); });
    }

    resize() {
      const p = this.canvas.parentElement;
      this.canvas.width  = p.offsetWidth;
      this.canvas.height = p.offsetHeight;
      this.w = this.canvas.width;
      this.h = this.canvas.height;
    }

    initBlobs() {
      const n = window.innerWidth < 768 ? Math.min(2, this.opts.count) : this.opts.count;
      this.blobs = Array.from({ length: n }, (_, i) => ({
        x: this.w * (0.2 + i * 0.35),
        y: this.h * (0.25 + (i % 2) * 0.45),
        r: Math.min(this.w, this.h) * (0.18 + Math.random() * 0.14),
        ox: Math.random() * 1000, oy: Math.random() * 1000,
        speed: this.opts.speed + Math.random() * 0.0002,
        color: this.opts.colors[i % this.opts.colors.length],
        phase: i * (Math.PI * 2 / n),
      }));
    }

    drawOrganic(ctx, cx, cy, r, phase) {
      const pts = 8;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const angle = (i / pts) * Math.PI * 2;
        const noise = 0.72 + 0.28 * Math.sin(angle * 2.2 + phase + this.t * 0.38) * Math.cos(angle * 1.7 + phase * 0.8 + this.t * 0.28);
        const rr = r * noise;
        const x  = cx + Math.cos(angle) * rr;
        const y  = cy + Math.sin(angle) * rr;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
    }

    animate() {
      if (!this.canvas || !this.running) return;
      this.t += 0.005;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      this.blobs.forEach(b => {
        const nx = Math.sin(b.ox * 1.3 + this.t * 0.6) * Math.cos(b.oy * 0.9 + this.t * 0.4);
        const ny = Math.cos(b.oy * 1.2 + this.t * 0.5) * Math.sin(b.ox * 0.8 + this.t * 0.35);
        b.x += nx * 0.5; b.y += ny * 0.5;
        b.x = ((b.x % this.w) + this.w) % this.w;
        b.y = ((b.y % this.h) + this.h) % this.h;
        b.ox += b.speed; b.oy += b.speed * 0.7;
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grad.addColorStop(0, b.color + '44');
        grad.addColorStop(0.45, b.color + '18');
        grad.addColorStop(1, 'transparent');
        ctx.save();
        ctx.globalAlpha = this.opts.opacity;
        this.drawOrganic(ctx, b.x, b.y, b.r, b.phase);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(() => this.animate());
    }
  }

  window.addEventListener('load', () => {
    const configs = [
      { id:'blob-hero',    opts:{ colors:['#ff2d6b','#ec4899','#db2777'], opacity:0.20 } },
      { id:'blob-about',   opts:{ colors:['#ff2d6b','#be185d'],           opacity:0.15 } },
      { id:'blob-features',opts:{ colors:['#ff2d6b','#9333ea'],           opacity:0.13 } },
      { id:'blob-demo',    opts:{ colors:['#ec4899','#ff2d6b'],           opacity:0.14 } },
      { id:'blob-how',     opts:{ colors:['#ff2d6b','#be185d'],           opacity:0.14 } },
      { id:'blob-impact',  opts:{ colors:['#ec4899','#ff2d6b'],           opacity:0.15 } },
      { id:'blob-cta',     opts:{ colors:['#ff2d6b','#db2777','#9333ea'],opacity:0.18 } },
    ];
    configs.forEach(({ id, opts }) => new BlobCanvas(id, opts));
  });

  window.BlobCanvas = BlobCanvas;
})();
