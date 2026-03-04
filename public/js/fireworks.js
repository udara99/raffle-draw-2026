/* ============================================
   FIREWORKS — Canvas particle system
   ============================================ */

class FireworksSystem {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.fireworks = [];
        this.particles = [];
        this.running = false;
        this.animFrame = null;
    }

    init() {
        if (this.canvas) return;
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'fireworks-canvas';
        this.canvas.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:1000;';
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

    start(duration = 5000) {
        this.init();
        this.running = true;
        this.fireworks = [];
        this.particles = [];

        const startTime = performance.now();
        const colors = ['#F26522', '#FF8C42', '#FFD700', '#FFA500', '#FFFFFF', '#FF6B35', '#FFE066'];

        // Launch fireworks at intervals
        const launchInterval = setInterval(() => {
            if (!this.running) {
                clearInterval(launchInterval);
                return;
            }
            const x = Math.random() * this.canvas.width * 0.6 + this.canvas.width * 0.2;
            const y = Math.random() * this.canvas.height * 0.4 + this.canvas.height * 0.1;
            this._explode(x, y, colors[Math.floor(Math.random() * colors.length)]);
        }, 300);

        // Initial burst
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                if (!this.running) return;
                const x = Math.random() * this.canvas.width * 0.6 + this.canvas.width * 0.2;
                const y = Math.random() * this.canvas.height * 0.4 + this.canvas.height * 0.1;
                this._explode(x, y, colors[Math.floor(Math.random() * colors.length)]);
            }, i * 100);
        }

        const animate = (time) => {
            if (!this.running) return;

            this.ctx.fillStyle = 'rgba(15, 15, 26, 0.15)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            this.particles = this.particles.filter(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.03; // gravity
                p.opacity -= 0.012;
                p.radius *= 0.98;

                if (p.opacity <= 0 || p.radius < 0.3) return false;

                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = p.color;
                this.ctx.globalAlpha = p.opacity;
                this.ctx.fill();

                // Glow effect
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = p.color;
                this.ctx.fill();
                this.ctx.shadowBlur = 0;
                this.ctx.globalAlpha = 1;

                // Trail
                if (p.trail) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2);
                    this.ctx.strokeStyle = p.color;
                    this.ctx.globalAlpha = p.opacity * 0.3;
                    this.ctx.lineWidth = p.radius * 0.5;
                    this.ctx.stroke();
                    this.ctx.globalAlpha = 1;
                }

                return true;
            });

            const elapsed = time - startTime;
            if (elapsed < duration || this.particles.length > 0) {
                this.animFrame = requestAnimationFrame(animate);
            } else {
                clearInterval(launchInterval);
                this.stop();
            }

            if (elapsed >= duration) {
                clearInterval(launchInterval);
            }
        };

        this.animFrame = requestAnimationFrame(animate);
    }

    _explode(x, y, color) {
        const count = 60 + Math.floor(Math.random() * 40);
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
            const speed = Math.random() * 4 + 1;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Math.random() * 3 + 1,
                color: color,
                opacity: 1,
                trail: Math.random() > 0.5,
            });
        }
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

window.Fireworks = new FireworksSystem();
