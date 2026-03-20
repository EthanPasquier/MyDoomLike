// ============================================================
// FPS CONTROLLER — ZQSD/WASD, jump, crouch, collision
// ============================================================
class FPSController {
    constructor(fpsCamera, physics) {
        this.camera = fpsCamera;
        this.physics = physics;
        this.x = 0;
        this.z = 0;
        this.y = 0;
        this.vy = 0;
        this.onGround = true;
        this.isMoving = false;
        this.hp = CONST.PLAYER_MAX_HP;
        this.isDead = false;
        this.keys = new Set();
    }

    init(cellX, cellZ, angle) {
        const pos = this.physics.cellToWorld(cellX, cellZ);
        this.x = pos.x;
        this.z = pos.z;
        this.y = 0;
        this.vy = 0;
        this.onGround = true;
        this.hp = CONST.PLAYER_MAX_HP;
        this.isDead = false;
        this.keys = new Set();
        this.camera.init(this.x, CONST.PLAYER_HEIGHT, this.z, angle);
    }

    update(dt, input) {
        if (this.isDead) return;

        // Movement input
        const fwd = this.camera.getForwardXZ();
        const right = this.camera.getRightXZ();
        let moveX = 0;
        let moveZ = 0;

        // ZQSD (FR) + WASD (EN)
        if (input.isKeyDown('w') || input.isKeyDown('z')) { moveX += fwd.x; moveZ += fwd.z; }
        if (input.isKeyDown('s'))                          { moveX -= fwd.x; moveZ -= fwd.z; }
        if (input.isKeyDown('a') || input.isKeyDown('q')) { moveX -= right.x; moveZ -= right.z; }
        if (input.isKeyDown('d'))                          { moveX += right.x; moveZ += right.z; }

        // Normalize diagonal
        const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
        if (len > 0) {
            moveX /= len;
            moveZ /= len;
        }

        this.isMoving = len > 0;

        // Sprint
        let speed = CONST.PLAYER_SPEED;
        if (input.isKeyDown('shift')) speed *= CONST.PLAYER_SPRINT_MULT;

        // Apply movement with collision
        const dx = moveX * speed * dt;
        const dz = moveZ * speed * dt;
        const newPos = this.physics.moveWithCollision(this.x, this.z, dx, dz, CONST.PLAYER_RADIUS);
        this.x = newPos.x;
        this.z = newPos.z;

        // Gravity & jump
        if (input.isKeyDown(' ') && this.onGround) {
            this.vy = CONST.PLAYER_JUMP_FORCE;
            this.onGround = false;
        }

        this.vy += CONST.PLAYER_GRAVITY * dt;
        this.y += this.vy * dt;

        if (this.y <= 0) {
            this.y = 0;
            this.vy = 0;
            this.onGround = true;
        }

        // Update camera
        this.camera.update(dt, input, this.isMoving);
        this.camera.setPosition(this.x, CONST.PLAYER_HEIGHT + this.y, this.z);
    }

    takeDamage(amount) {
        if (this.isDead) return;
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.isDead = true;
        }
    }

    heal(amount) {
        this.hp = Math.min(CONST.PLAYER_MAX_HP, this.hp + amount);
    }

    getPosition() {
        return { x: this.x, y: this.y, z: this.z };
    }

    getCellPosition() {
        return this.physics.worldToCell(this.x, this.z);
    }

    addKey(keyType) {
        this.keys.add(keyType);
    }

    hasKey(keyType) {
        return this.keys.has(keyType);
    }
}
