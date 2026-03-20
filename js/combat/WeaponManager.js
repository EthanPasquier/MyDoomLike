// ============================================================
// WEAPON MANAGER — Current weapon, switch (1=shotgun, 2=fists)
// ============================================================
class WeaponManager {
    constructor(raycaster, weaponSprite, assets) {
        this.shotgun = new Shotgun(raycaster, weaponSprite, assets);
        this.fists = new Fists(raycaster, weaponSprite, assets);
        this.currentWeapon = this.shotgun;
        this.currentSlot = 1;
        this.shotsFired = 0;
        this.shotsHit = 0;
    }

    init() {
        this.shotgun.init();
        this.currentWeapon = this.shotgun;
        this.currentSlot = 1;
        this.shotsFired = 0;
        this.shotsHit = 0;
    }

    update(dt, input, isMoving) {
        // Weapon switch
        if (input.isKeyDown('1') && this.currentSlot !== 1) {
            this.switchTo(1);
        } else if (input.isKeyDown('2') && this.currentSlot !== 2) {
            this.switchTo(2);
        }

        this.currentWeapon.update(dt);
    }

    switchTo(slot) {
        this.currentSlot = slot;
        if (slot === 1) {
            this.currentWeapon = this.shotgun;
            this.shotgun.init();
        } else {
            this.currentWeapon = this.fists;
            this.fists.init();
        }
    }

    fire(playerX, playerY, playerZ, yaw, pitch, enemyCheckFn) {
        const hits = this.currentWeapon.fire(playerX, playerY, playerZ, yaw, pitch, enemyCheckFn);
        if (hits !== null) {
            this.shotsFired++;
            if (hits && hits.some(h => h.entity)) {
                this.shotsHit++;
            }
        }
        return hits;
    }

    canFire() {
        return this.currentWeapon.canFire();
    }

    addAmmo(amount) {
        this.shotgun.addAmmo(amount);
    }

    canPickupAmmo() {
        return this.shotgun.canPickupAmmo();
    }

    getAmmoDisplay() {
        return this.currentWeapon.getAmmoDisplay();
    }

    getAccuracy() {
        if (this.shotsFired === 0) return 0;
        return Math.round((this.shotsHit / this.shotsFired) * 100);
    }

    getCurrentWeaponName() {
        return this.currentSlot === 1 ? 'SHOTGUN' : 'FISTS';
    }
}
