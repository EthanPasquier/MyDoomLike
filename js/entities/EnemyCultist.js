// ============================================================
// ENEMY CULTIST — Fast melee attacker in dark robes
// ============================================================
class EnemyCultist extends Enemy {
    constructor(cellX, cellZ, cellSize, assets, scene) {
        super('cultist', cellX, cellZ, cellSize, assets, scene);
    }

    // Cultist-specific: rushes faster when close to player
    update(dt, playerX, playerZ, physics, onAttack, soundManager) {
        // Speed boost when chasing and close
        if (this.state === 'chase') {
            const dist = this.distanceTo(playerX, playerZ);
            this.speed = dist < 8 ? this.data.speed * 1.3 : this.data.speed;
        }
        super.update(dt, playerX, playerZ, physics, onAttack, soundManager);
    }
}
