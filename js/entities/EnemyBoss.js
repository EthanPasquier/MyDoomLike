// ============================================================
// ENEMY BOSS — 500HP, 3 phases, invokes minions
// ============================================================
class EnemyBoss extends Enemy {
    constructor(cellX, cellZ, cellSize, assets, scene) {
        super('boss', cellX, cellZ, cellSize, assets, scene);
        this.phase = 0;
        this.minionSpawnTimer = 0;
        this.minionSpawnInterval = 8;
        this.alertRange = 50; // Always aggro
        this.onMinionSpawn = null;
    }

    update(dt, playerX, playerZ, physics, onAttack, soundManager) {
        if (this.state === 'dead' || this.state === 'dying') {
            super.update(dt, playerX, playerZ, physics, onAttack, soundManager);
            return;
        }

        // Phase transitions
        const hpRatio = this.hp / this.maxHp;
        const phases = this.data.phases;
        let newPhase = 0;
        for (let i = phases.length - 1; i >= 0; i--) {
            if (hpRatio <= phases[i].hpThreshold) {
                newPhase = i;
            }
        }

        if (newPhase !== this.phase) {
            this.phase = newPhase;
            const phaseData = phases[this.phase];
            this.speed = phaseData.speed;
            this.attackCooldown = phaseData.attackCooldown;
        }

        // Minion spawning in phase 2+
        const currentPhase = phases[this.phase];
        if (currentPhase.spawnsMinions) {
            this.minionSpawnTimer -= dt;
            if (this.minionSpawnTimer <= 0) {
                this.minionSpawnTimer = this.minionSpawnInterval;
                if (this.onMinionSpawn) {
                    this.onMinionSpawn(this.x, this.z);
                }
            }
        }

        // Enraged: faster, more aggressive
        if (currentPhase.enraged) {
            this.speed = currentPhase.speed * 1.2;
        }

        // Always aggro
        if (this.state === 'idle') {
            this.state = 'chase';
        }

        super.update(dt, playerX, playerZ, physics, onAttack, soundManager);
    }

    die() {
        super.die();
        // Boss death is special — triggers victory
    }
}
