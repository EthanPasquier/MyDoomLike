// ============================================================
// DAMAGE FLASH — Red overlay on hit, vignette at low HP
// ============================================================
class DamageFlash {
    constructor() {
        this.flashEl = null;
        this.vignetteEl = null;
        this.flashOpacity = 0;
    }

    init() {
        const overlay = document.getElementById('hud-overlay');

        this.flashEl = document.createElement('div');
        this.flashEl.style.cssText = `
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(255, 0, 0, 0);
            pointer-events: none;
            z-index: 90;
            transition: background 0.05s;
        `;
        overlay.appendChild(this.flashEl);

        this.vignetteEl = document.createElement('div');
        this.vignetteEl.style.cssText = `
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            pointer-events: none;
            z-index: 89;
            opacity: 0;
            background: radial-gradient(ellipse at center, transparent 50%, rgba(150, 0, 0, 0.8) 100%);
        `;
        overlay.appendChild(this.vignetteEl);
    }

    flash() {
        this.flashOpacity = 0.4;
    }

    update(dt, playerHp, maxHp) {
        // Flash fade
        if (this.flashOpacity > 0) {
            this.flashOpacity -= dt * 3;
            if (this.flashOpacity < 0) this.flashOpacity = 0;
        }
        this.flashEl.style.background = `rgba(255, 0, 0, ${this.flashOpacity})`;

        // Low HP vignette
        const hpRatio = playerHp / maxHp;
        if (hpRatio < 0.3) {
            const intensity = (1 - hpRatio / 0.3) * 0.7;
            // Pulse effect
            const pulse = 0.5 + Math.sin(Date.now() * 0.005) * 0.3;
            this.vignetteEl.style.opacity = intensity * pulse;
        } else {
            this.vignetteEl.style.opacity = 0;
        }
    }
}
