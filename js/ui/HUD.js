// ============================================================
// HUD — Health bar, ammo, kills, weapon name, interaction prompt
// ============================================================
class HUD {
    constructor() {
        this.container = null;
        this.healthBar = null;
        this.healthText = null;
        this.ammoText = null;
        this.killsText = null;
        this.weaponText = null;
        this.interactPrompt = null;
        this.crosshair = null;
        this.keySlots = {};
        this.messageEl = null;
        this.messageTimer = 0;
    }

    init() {
        const overlay = document.getElementById('hud-overlay');

        // Bottom HUD bar
        this.container = document.createElement('div');
        this.container.id = 'hud-bar';
        this.container.style.cssText = `
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 50px;
            background: ${CONST.COLOR_HUD_BG};
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 20px;
            font-family: ${CONST.HUD_FONT};
            font-size: 18px;
            color: #FFFFFF;
            z-index: 100;
            border-top: 2px solid #444;
        `;

        // Health section
        const healthSection = document.createElement('div');
        healthSection.style.cssText = 'display: flex; align-items: center; gap: 10px;';

        const healthLabel = document.createElement('span');
        healthLabel.textContent = 'HP';
        healthLabel.style.color = '#888';
        healthSection.appendChild(healthLabel);

        const healthBarBg = document.createElement('div');
        healthBarBg.style.cssText = 'width: 120px; height: 16px; background: #333; border: 1px solid #555;';
        this.healthBar = document.createElement('div');
        this.healthBar.style.cssText = `width: 100%; height: 100%; background: ${CONST.COLOR_HEALTH_BAR}; transition: width 0.2s;`;
        healthBarBg.appendChild(this.healthBar);
        healthSection.appendChild(healthBarBg);

        this.healthText = document.createElement('span');
        this.healthText.style.cssText = 'min-width: 45px; text-align: right;';
        healthSection.appendChild(this.healthText);

        this.container.appendChild(healthSection);

        // Weapon + Ammo center
        const centerSection = document.createElement('div');
        centerSection.style.cssText = 'text-align: center;';

        this.weaponText = document.createElement('div');
        this.weaponText.style.cssText = 'font-size: 12px; color: #888;';
        centerSection.appendChild(this.weaponText);

        this.ammoText = document.createElement('div');
        this.ammoText.style.cssText = `font-size: 22px; color: ${CONST.COLOR_AMMO}; font-weight: bold;`;
        centerSection.appendChild(this.ammoText);

        this.container.appendChild(centerSection);

        // Kills
        this.killsText = document.createElement('div');
        this.killsText.style.cssText = 'color: #FF4444; font-size: 16px;';
        this.container.appendChild(this.killsText);

        overlay.appendChild(this.container);

        // Crosshair
        this.crosshair = document.createElement('div');
        this.crosshair.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 4px;
            height: 4px;
            background: rgba(255,255,255,0.8);
            border-radius: 50%;
            z-index: 100;
            pointer-events: none;
        `;
        overlay.appendChild(this.crosshair);

        // Interaction prompt
        this.interactPrompt = document.createElement('div');
        this.interactPrompt.style.cssText = `
            position: fixed;
            bottom: 70px;
            left: 50%;
            transform: translateX(-50%);
            font-family: ${CONST.HUD_FONT};
            font-size: 16px;
            color: #FFAA00;
            background: rgba(0,0,0,0.6);
            padding: 5px 15px;
            border: 1px solid #FFAA00;
            display: none;
            z-index: 100;
        `;
        overlay.appendChild(this.interactPrompt);

        // Key slots display
        const keyContainer = document.createElement('div');
        keyContainer.style.cssText = `
            position: fixed;
            top: 10px;
            left: 10px;
            display: flex;
            gap: 6px;
            z-index: 100;
        `;
        for (const keyType of CONST.KEY_TYPES) {
            const slot = document.createElement('div');
            const color = CONST.KEY_COLORS[keyType];
            slot.style.cssText = `
                width: 24px;
                height: 24px;
                border: 2px solid #444;
                background: #222;
                opacity: 0.4;
            `;
            slot.dataset.keyType = keyType;
            slot.dataset.color = color;
            keyContainer.appendChild(slot);
            this.keySlots[keyType] = slot;
        }
        overlay.appendChild(keyContainer);

        // Message display (for locked door feedback etc.)
        this.messageEl = document.createElement('div');
        this.messageEl.style.cssText = `
            position: fixed;
            top: 40%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-family: ${CONST.HUD_FONT};
            font-size: 18px;
            color: #FF4444;
            background: rgba(0,0,0,0.7);
            padding: 8px 20px;
            border: 1px solid #FF4444;
            display: none;
            z-index: 100;
            text-align: center;
        `;
        overlay.appendChild(this.messageEl);
    }

    update(hp, maxHp, ammoDisplay, weaponName, kills, totalEnemies) {
        const hpPercent = (hp / maxHp) * 100;
        this.healthBar.style.width = hpPercent + '%';
        this.healthBar.style.background = hpPercent < 30 ? CONST.COLOR_HEALTH_LOW : CONST.COLOR_HEALTH_BAR;
        this.healthText.textContent = Math.ceil(hp);
        this.healthText.style.color = hpPercent < 30 ? CONST.COLOR_HEALTH_LOW : '#FFFFFF';

        this.ammoText.textContent = `SHELLS: ${ammoDisplay}`;
        this.weaponText.textContent = weaponName;
        this.killsText.textContent = `KILLS: ${kills}/${totalEnemies}`;
    }

    showInteractPrompt(text) {
        this.interactPrompt.textContent = text;
        this.interactPrompt.style.display = 'block';
    }

    hideInteractPrompt() {
        this.interactPrompt.style.display = 'none';
    }

    updateKeys(playerKeys) {
        for (const keyType of CONST.KEY_TYPES) {
            const slot = this.keySlots[keyType];
            if (slot) {
                if (playerKeys && playerKeys.has(keyType)) {
                    slot.style.background = slot.dataset.color;
                    slot.style.opacity = '1';
                    slot.style.borderColor = '#FFF';
                } else {
                    slot.style.background = '#222';
                    slot.style.opacity = '0.4';
                    slot.style.borderColor = '#444';
                }
            }
        }
    }

    showMessage(text) {
        this.messageEl.textContent = text;
        this.messageEl.style.display = 'block';
        this.messageTimer = 2.0;
    }

    updateMessage(dt) {
        if (this.messageTimer > 0) {
            this.messageTimer -= dt;
            if (this.messageTimer <= 0) {
                this.messageEl.style.display = 'none';
            }
        }
    }

    show() { this.container.style.display = 'flex'; this.crosshair.style.display = 'block'; }
    hide() { this.container.style.display = 'none'; this.crosshair.style.display = 'none'; this.hideInteractPrompt(); }
}
