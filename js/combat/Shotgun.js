// ============================================================
// SHOTGUN — Hitscan fire, pump cycle, spread, recoil
// ============================================================
class Shotgun {
    constructor(raycaster, weaponSprite, assets) {
        this.raycaster = raycaster;
        this.weaponSprite = weaponSprite;
        this.assets = assets;

        this.ammo = CONST.SHOTGUN_START_AMMO;
        this.maxAmmo = CONST.SHOTGUN_MAX_AMMO;
        this.magSize = CONST.SHOTGUN_MAG;
        this.shells = this.magSize;
        this.cooldownTimer = 0;
        this.pumpTimer = 0;
        this.state = 'ready'; // ready, firing, pumping
    }

    init() {
        this.weaponSprite.setWeapon({
            idle: this.assets.generateShotgunSprite(),
            fire: this.assets.generateShotgunFireSprite(),
            alt: this.assets.generateFistAltSprite(),
        });
        this.ammo = CONST.SHOTGUN_START_AMMO;
        this.shells = this.magSize;
        this.state = 'ready';
        this.altTimer = 0;
    }

    update(dt) {
        if (this.altTimer > 0) {
            this.altTimer -= dt;
            if (this.altTimer <= 0) {
                this.weaponSprite.setFrame('idle');
            }
            return;
        }
        switch (this.state) {
            case 'firing':
                this.cooldownTimer -= dt;
                if (this.cooldownTimer <= 0) {
                    this.state = 'pumping';
                    this.pumpTimer = CONST.SHOTGUN_PUMP_TIME * 0.5;
                    this.weaponSprite.setFrame('idle');
                }
                break;
            case 'pumping':
                this.pumpTimer -= dt;
                if (this.pumpTimer <= 0) {
                    // Auto-reload from reserve
                    if (this.shells <= 0 && this.ammo > 0) {
                        const reload = Math.min(this.magSize, this.ammo);
                        this.shells = reload;
                        this.ammo -= reload;
                    }
                    this.state = 'ready';
                }
                break;
        }
    }

    fire(playerX, playerY, playerZ, yaw, pitch, enemyCheckFn) {
        if (this.state !== 'ready') return null;
        if (this.shells <= 0) {
            // Try reload
            if (this.ammo > 0) {
                const reload = Math.min(this.magSize, this.ammo);
                this.shells = reload;
                this.ammo -= reload;
            } else {
                return null; // No ammo
            }
        }

        this.shells--;
        this.state = 'firing';
        this.cooldownTimer = 0.1; // Brief fire frame
        this.weaponSprite.setFrame('fire');
        this.weaponSprite.addRecoil(30);

        // Raycast
        return this.raycaster.fireShotgun(
            playerX, playerY, playerZ,
            yaw, pitch,
            enemyCheckFn
        );
    }

    canFire() {
        return this.state === 'ready' && (this.shells > 0 || this.ammo > 0);
    }

    addAmmo(amount) {
        this.ammo = Math.min(this.maxAmmo, this.ammo + amount);
    }

    canPickupAmmo() {
        return this.ammo < this.maxAmmo;
    }

    getAmmoDisplay() {
        return `${this.shells}/${this.ammo}`;
    }

    getTotalAmmo() {
        return this.shells + this.ammo;
    }
}
