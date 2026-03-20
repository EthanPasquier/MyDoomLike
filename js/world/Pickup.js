// ============================================================
// PICKUP — Billboard floating item: ammo, health
// ============================================================
class Pickup {
    constructor(type, cellX, cellZ, cellSize, assets, scene) {
        this.type = type; // 'health', 'ammo_shells', or key types
        this.cellX = cellX;
        this.cellZ = cellZ;
        this.active = true;
        this.isKey = CONST.KEY_TYPES.includes(type);
        this.bobTimer = Math.random() * Math.PI * 2;

        const x = (cellX + 0.5) * cellSize;
        const z = (cellZ + 0.5) * cellSize;
        this.x = x;
        this.z = z;
        this.baseY = 0.8;

        // Create billboard sprite
        const canvas = assets.generatePickupSprite(type);
        const texture = new THREE.CanvasTexture(canvas);
        texture.magFilter = THREE.NearestFilter;
        texture.minFilter = THREE.NearestFilter;

        const material = new THREE.SpriteMaterial({ map: texture });
        this.sprite = new THREE.Sprite(material);
        this.sprite.scale.set(0.8, 0.8, 0.8);
        this.sprite.position.set(x, this.baseY, z);
        scene.add(this.sprite);
    }

    update(dt) {
        if (!this.active) return;
        this.bobTimer += dt * CONST.PICKUP_BOB_SPEED;
        this.sprite.position.y = this.baseY + Math.sin(this.bobTimer) * CONST.PICKUP_BOB_HEIGHT;
    }

    collect(player) {
        if (!this.active) return false;

        const dist = MathUtils.distance2D(player.x, player.z, this.x, this.z);
        if (dist < CONST.PICKUP_RADIUS) {
            if (this.isKey) {
                this.active = false;
                this.sprite.visible = false;
                return 'key';
            } else if (this.type === 'health' && player.hp < CONST.PLAYER_MAX_HP) {
                player.heal(CONST.PICKUP_HEALTH_AMOUNT);
                this.active = false;
                this.sprite.visible = false;
                return true;
            } else if (this.type === 'ammo_shells') {
                this.active = false;
                this.sprite.visible = false;
                return true; // Ammo added by WeaponManager
            }
        }
        return false;
    }

    getAmmoAmount() {
        return CONST.PICKUP_AMMO_AMOUNT;
    }

    destroy(scene) {
        scene.remove(this.sprite);
    }
}
