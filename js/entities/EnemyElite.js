// ============================================================
// ENEMY ELITE — Projectile attacker, tanky
// ============================================================
class EnemyElite extends Enemy {
    constructor(cellX, cellZ, cellSize, assets, scene) {
        super('elite', cellX, cellZ, cellSize, assets, scene);
    }

    // Elite-specific: telegraphs attacks, fires projectiles
    update(dt, playerX, playerZ, physics, onAttack, soundManager) {
        super.update(dt, playerX, playerZ, physics, onAttack, soundManager);
    }
}
