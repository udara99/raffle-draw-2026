/* ============================================
   SOUND EFFECTS — Web Audio API
   ============================================ */

class SoundEffects {
    constructor() {
        this.audioCtx = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    _ensureContext() {
        if (!this.audioCtx) this.init();
        if (this.audioCtx && this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
        return this.audioCtx;
    }

    playDrumRoll(duration = 3) {
        const ctx = this._ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(150, now);
        oscillator.frequency.linearRampToValueAtTime(300, now + duration);

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.3, now + duration * 0.8);
        gainNode.gain.linearRampToValueAtTime(0, now + duration);

        // Add tremolo for drum roll effect
        const tremolo = ctx.createOscillator();
        const tremoloGain = ctx.createGain();
        tremolo.frequency.setValueAtTime(15, now);
        tremolo.frequency.linearRampToValueAtTime(30, now + duration);
        tremoloGain.gain.value = 0.15;

        tremolo.connect(tremoloGain);
        tremoloGain.connect(gainNode.gain);

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.start(now);
        tremolo.start(now);
        oscillator.stop(now + duration);
        tremolo.stop(now + duration);

        // Add noise bursts
        for (let i = 0; i < duration * 20; i++) {
            const t = now + (i / 20);
            const noiseOsc = ctx.createOscillator();
            const noiseGain = ctx.createGain();
            noiseOsc.type = 'square';
            noiseOsc.frequency.value = 100 + Math.random() * 200;
            const vol = Math.min(0.1, (i / (duration * 20)) * 0.1);
            noiseGain.gain.setValueAtTime(vol, t);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
            noiseOsc.connect(noiseGain);
            noiseGain.connect(ctx.destination);
            noiseOsc.start(t);
            noiseOsc.stop(t + 0.05);
        }
    }

    playFanfare() {
        const ctx = this._ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const notes = [
            { freq: 523.25, start: 0, dur: 0.2 },     // C5
            { freq: 659.25, start: 0.2, dur: 0.2 },   // E5
            { freq: 783.99, start: 0.4, dur: 0.2 },   // G5
            { freq: 1046.5, start: 0.6, dur: 0.6 },   // C6
            { freq: 783.99, start: 0.8, dur: 0.15 },   // G5
            { freq: 1046.5, start: 1.0, dur: 0.8 },   // C6 (held)
        ];

        notes.forEach(note => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = note.freq;

            gain.gain.setValueAtTime(0, now + note.start);
            gain.gain.linearRampToValueAtTime(0.2, now + note.start + 0.02);
            gain.gain.setValueAtTime(0.2, now + note.start + note.dur * 0.7);
            gain.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + note.start);
            osc.stop(now + note.start + note.dur + 0.01);

            // Add harmonics for richness
            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'triangle';
            osc2.frequency.value = note.freq * 2;
            gain2.gain.setValueAtTime(0, now + note.start);
            gain2.gain.linearRampToValueAtTime(0.05, now + note.start + 0.02);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.start(now + note.start);
            osc2.stop(now + note.start + note.dur + 0.01);
        });
    }

    playClick() {
        const ctx = this._ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
    }

    playSuccess() {
        const ctx = this._ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const notes = [
            { freq: 523.25, start: 0, dur: 0.12 },
            { freq: 659.25, start: 0.1, dur: 0.12 },
            { freq: 783.99, start: 0.2, dur: 0.25 },
        ];

        notes.forEach(note => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = note.freq;
            gain.gain.setValueAtTime(0, now + note.start);
            gain.gain.linearRampToValueAtTime(0.15, now + note.start + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + note.start);
            osc.stop(now + note.start + note.dur + 0.01);
        });
    }
}

window.SFX = new SoundEffects();
