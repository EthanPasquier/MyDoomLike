// ============================================================
// SOUND MANAGER — Web Audio API procedural sounds
// ============================================================
class SoundManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.masterGain = null;
    }

    init() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.3;
            this.masterGain.connect(this.ctx.destination);
        } catch (e) {
            this.enabled = false;
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    play(soundName) {
        if (!this.enabled || !this.ctx) return;
        this.resume();

        switch (soundName) {
            case 'shotgun': this._shotgunBlast(); break;
            case 'shotgunPump': this._shotgunPump(); break;
            case 'fistSwing': this._fistSwing(); break;
            case 'fistHit': this._fistHit(); break;
            case 'enemyHit': this._enemyHit(); break;
            case 'enemyDeath': this._enemyDeath(); break;
            case 'enemyAlert': this._enemyAlert(); break;
            case 'playerHit': this._playerHit(); break;
            case 'pickup': this._pickup(); break;
            case 'doorOpen': this._doorOpen(); break;
            case 'footstep': this._footstep(); break;
            case 'bossDeath': this._bossDeath(); break;
            case 'bossAlert': this._bossAlert(); break;
            case 'projectile': this._projectile(); break;
        }
    }

    _noise(duration, gain) {
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(gain, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        source.connect(g).connect(this.masterGain);
        source.start();
        return source;
    }

    _tone(freq, duration, type, gain) {
        const osc = this.ctx.createOscillator();
        osc.type = type || 'square';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(gain || 0.3, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.connect(g).connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    _shotgunBlast() {
        this._noise(0.3, 0.8);
        this._tone(100, 0.15, 'sawtooth', 0.4);
        this._tone(60, 0.2, 'square', 0.3);
    }

    _shotgunPump() {
        setTimeout(() => {
            if (this.ctx) {
                this._noise(0.1, 0.2);
                this._tone(200, 0.05, 'square', 0.1);
            }
        }, 100);
    }

    _fistSwing() {
        this._noise(0.1, 0.2);
        this._tone(300, 0.08, 'sawtooth', 0.15);
    }

    _fistHit() {
        this._noise(0.15, 0.4);
        this._tone(100, 0.1, 'square', 0.3);
    }

    _enemyHit() {
        this._noise(0.08, 0.3);
        this._tone(200, 0.1, 'sawtooth', 0.2);
    }

    _enemyDeath() {
        this._tone(400, 0.1, 'sawtooth', 0.3);
        this._tone(200, 0.2, 'sawtooth', 0.2);
        this._tone(100, 0.3, 'square', 0.3);
        this._noise(0.2, 0.3);
    }

    _enemyAlert() {
        this._tone(300, 0.1, 'square', 0.15);
        setTimeout(() => this._tone(400, 0.1, 'square', 0.15), 100);
    }

    _playerHit() {
        this._noise(0.15, 0.5);
        this._tone(80, 0.2, 'sawtooth', 0.4);
    }

    _pickup() {
        this._tone(440, 0.08, 'square', 0.2);
        setTimeout(() => this._tone(660, 0.08, 'square', 0.2), 80);
        setTimeout(() => this._tone(880, 0.1, 'square', 0.2), 160);
    }

    _doorOpen() {
        this._tone(100, 0.3, 'sawtooth', 0.15);
        this._noise(0.4, 0.1);
    }

    _footstep() {
        this._noise(0.05, 0.05);
    }

    _bossDeath() {
        this._tone(200, 0.3, 'sawtooth', 0.5);
        this._tone(100, 0.5, 'square', 0.4);
        this._noise(0.5, 0.4);
        setTimeout(() => {
            this._tone(50, 0.8, 'sawtooth', 0.3);
            this._noise(0.4, 0.3);
        }, 300);
    }

    _bossAlert() {
        this._tone(150, 0.2, 'sawtooth', 0.3);
        this._tone(100, 0.3, 'square', 0.3);
        setTimeout(() => this._tone(200, 0.2, 'sawtooth', 0.3), 200);
    }

    _projectile() {
        this._tone(500, 0.15, 'sine', 0.15);
    }
}
