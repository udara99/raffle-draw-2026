/* ============================================
   CONFETTI — Canvas particle system
   ============================================ */

class ConfettiSystem {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
        this.running = false;
        this.animFrame = null;
    }

    init() {
        if (this.canvas) return;
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'confetti-canvas';
        this.canvas.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:999;';
        document.body.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        this._resize();
        window.addEventListener('resize', () => this._resize());
    }

    _resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    start(duration = 4000) {
        this.init();
        this.running = true;
        this.particles = [];

        const colors = ['#F26522', '#FF8C42', '#FFD700', '#FFA500', '#FFFFFF', '#FF6B35'];
        const count = 150;

        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height * -1,
                w: Math.random() * 10 + 5,
                h: Math.random() * 6 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * 3 + 2,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                opacity: 1,
                delay: Math.random() * 1000,
            });
        }

        const startTime = performance.now();
        const animate = (time) => {
            if (!this.running) return;

            const elapsed = time - startTime;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            let alive = 0;
            this.particles.forEach(p => {
                if (elapsed < p.delay) return;

                p.x += p.vx;
                p.vy += 0.05;
                p.y += p.vy;
                p.rotation += p.rotationSpeed;

                if (elapsed > duration - 1000) {
                    p.opacity = Math.max(0, p.opacity - 0.02);
                }

                if (p.y < this.canvas.height + 50 && p.opacity > 0) {
                    alive++;
                    this.ctx.save();
                    this.ctx.translate(p.x, p.y);
                    this.ctx.rotate((p.rotation * Math.PI) / 180);
                    this.ctx.globalAlpha = p.opacity;
                    this.ctx.fillStyle = p.color;
                    this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                    this.ctx.restore();
                }
            });

            if (alive > 0 && elapsed < duration + 2000) {
                this.animFrame = requestAnimationFrame(animate);
            } else {
                this.stop();
            }
        };

        this.animFrame = requestAnimationFrame(animate);
    }

    stop() {
        this.running = false;
        if (this.animFrame) {
            cancelAnimationFrame(this.animFrame);
            this.animFrame = null;
        }
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    destroy() {
        this.stop();
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
        this.canvas = null;
        this.ctx = null;
    }
}

window.Confetti = new ConfettiSystem();
