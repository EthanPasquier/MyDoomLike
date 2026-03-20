// ============================================================
// ENTITY — Base class: position, hp, sprite, takeDamage, die
// ============================================================
class Entity {
    constructor(x, z, hp) {
        this.x = x;
        this.z = z;
        this.y = 0;
        this.hp = hp;
        this.maxHp = hp;
        this.active = true;
        this.sprite = null;
        this.radius = 0.5;
        this.height = 1.8;
    }

    takeDamage(amount) {
        if (!this.active) return;
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.die();
        }
    }

    die() {
        this.active = false;
    }

    distanceTo(x, z) {
        return MathUtils.distance2D(this.x, this.z, x, z);
    }

    angleTo(x, z) {
        return MathUtils.angleBetween(this.x, this.z, x, z);
    }

    destroy(scene) {
        if (this.sprite) {
            scene.remove(this.sprite);
        }
    }
}
