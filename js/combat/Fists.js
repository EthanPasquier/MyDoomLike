// ============================================================
// FISTS — Melee short range, fast, 0 ammo
// ============================================================
class Fists {
    constructor(raycaster, weaponSprite, assets) {
        this.raycaster = raycaster;
        this.weaponSprite = weaponSprite;
        this.assets = assets;

        this.cooldownTimer = 0;
        this.state = 'ready'; // ready, punching
        this.isLeft = false;
    }

    init() {
        this.weaponSprite.setWeapon({
            idle: this.assets.generateFistSprite(false),
            fire: this.assets.generateFistSprite(true),
            alt: this.assets.generateFistAltSprite(),
        });
        this.state = 'ready';
        this.altTimer = 0;
    }

    update(dt) {
        // Alt gesture timer (F key)
        if (this.altTimer > 0) {
            this.altTimer -= dt;
            if (this.altTimer <= 0) {
                this.weaponSprite.setFrame('idle');
            }
            return; // Don't process other states while alt is active
        }

        if (this.state === 'punching') {
            this.cooldownTimer -= dt;
            if (this.cooldownTimer <= 0) {
                this.state = 'ready';
                this.weaponSprite.setFrame('idle');
            }
        }
    }

    fire(playerX, playerY, playerZ, yaw, pitch, enemyCheckFn) {
        if (this.state !== 'ready') return null;

        this.state = 'punching';
        this.cooldownTimer = CONST.FIST_COOLDOWN;
        this.isLeft = !this.isLeft;
        this.weaponSprite.setFrame('fire');
        this.weaponSprite.addRecoil(15);

        // Single raycast for melee
        const result = this.raycaster.raycastSingle(
            playerX, playerZ, yaw, CONST.FIST_RANGE,
            (x, z, dist) => {
                if (enemyCheckFn) {
                    return enemyCheckFn(x, z, playerY, dist);
                }
                return null;
            }
        );

        if (result.hit && result.entity) {
            return [result];
        }
        return [];
    }

    canFire() {
        return this.state === 'ready';
    }

    addAmmo() { }
    canPickupAmmo() { return false; }
    getAmmoDisplay() { return '∞'; }
    getTotalAmmo() { return Infinity; }
}
