// ============================================================
// ENEMY GUARD — Hitscan ranged attacker in suit
// ============================================================
class EnemyGuard extends Enemy {
    constructor(cellX, cellZ, cellSize, assets, scene) {
        super('guard', cellX, cellZ, cellSize, assets, scene);
    }

    // Guard-specific: tries to maintain distance
    update(dt, playerX, playerZ, physics, onAttack, soundManager) {
        if (this.state === 'chase') {
            const dist = this.distanceTo(playerX, playerZ);
            // If too close, stop advancing (prefers ranged)
            if (dist < this.attackRange * 0.4) {
                // Strafe instead of approaching
                const angle = this.angleTo(playerX, playerZ) + Math.PI / 2;
                const dx = Math.sin(angle) * this.speed * 0.5 * dt;
                const dz = Math.cos(angle) * this.speed * 0.5 * dt;
                const newPos = physics.moveWithCollision(this.x, this.z, dx, dz, this.radius);
                this.x = newPos.x;
                this.z = newPos.z;

                if (this.attackTimer <= 0 && physics.hasLineOfSight(this.x, this.z, playerX, playerZ)) {
                    this.state = 'attack';
                }
                return;
            }
        }
        super.update(dt, playerX, playerZ, physics, onAttack, soundManager);
    }
}
