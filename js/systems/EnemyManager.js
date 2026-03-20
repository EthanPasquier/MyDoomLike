// ============================================================
// ENEMY MANAGER — Spawn/update/remove all enemies, kill count
// ============================================================
class EnemyManager {
    constructor(scene, physics, assets, soundManager, goreSystem, projectileManager) {
        this.scene = scene;
        this.physics = physics;
        this.assets = assets;
        this.soundManager = soundManager;
        this.goreSystem = goreSystem;
        this.projectileManager = projectileManager;

        this.enemies = [];
        this.npcs = [];
        this.killCount = 0;
        this.totalEnemies = 0;
        this.bossDefeated = false;
    }

    spawnEnemies(levelData) {
        this.enemies = [];
        this.npcs = [];
        this.killCount = 0;
        this.bossDefeated = false;

        for (const eData of levelData.enemies) {
            const enemy = this._createEnemy(eData.type, eData.cellX, eData.cellZ, levelData.cellSize);
            this.enemies.push(enemy);
        }
        this.totalEnemies = this.enemies.length;

        // Spawn NPCs
        for (const nData of levelData.npcs) {
            const npc = new NPC(
                nData.id, nData.cellX, nData.cellZ,
                nData.dialogueKey, levelData.cellSize,
                this.assets, this.scene
            );
            this.npcs.push(npc);
        }
    }

    _createEnemy(type, cellX, cellZ, cellSize) {
        let enemy;
        switch (type) {
            case 'cultist':
                enemy = new EnemyCultist(cellX, cellZ, cellSize, this.assets, this.scene);
                break;
            case 'guard':
                enemy = new EnemyGuard(cellX, cellZ, cellSize, this.assets, this.scene);
                break;
            case 'elite':
                enemy = new EnemyElite(cellX, cellZ, cellSize, this.assets, this.scene);
                break;
            case 'boss':
                enemy = new EnemyBoss(cellX, cellZ, cellSize, this.assets, this.scene);
                // Set up minion spawning
                enemy.onMinionSpawn = (x, z) => {
                    this._spawnMinion(x, z, cellSize);
                };
                break;
            default:
                enemy = new EnemyCultist(cellX, cellZ, cellSize, this.assets, this.scene);
        }
        return enemy;
    }

    spawnEnemy(type, cellX, cellZ, cellSize) {
        const enemy = this._createEnemy(type, cellX, cellZ, cellSize);
        this.enemies.push(enemy);
        this.totalEnemies++;
        return enemy;
    }

    _spawnMinion(x, z, cellSize) {
        // Spawn cultists near the boss
        for (let i = 0; i < 2; i++) {
            const offX = MathUtils.randomRange(-2, 2);
            const offZ = MathUtils.randomRange(-2, 2);
            const cell = this.physics.worldToCell(x + offX, z + offZ);
            if (!this.physics.isSolid(cell.cellX, cell.cellZ)) {
                const minion = new EnemyCultist(cell.cellX, cell.cellZ, cellSize, this.assets, this.scene);
                minion.state = 'chase'; // Immediately aggressive
                this.enemies.push(minion);
                this.totalEnemies++;
            }
        }
    }

    update(dt, playerX, playerZ, playerController) {
        for (const enemy of this.enemies) {
            if (enemy.state === 'dead') continue;

            enemy.update(dt, playerX, playerZ, this.physics, (attacker) => {
                this._handleEnemyAttack(attacker, playerX, playerZ, playerController);
            }, this.soundManager);
        }

        for (const npc of this.npcs) {
            npc.update(dt);
        }
    }

    _handleEnemyAttack(enemy, playerX, playerZ, playerController) {
        const dist = enemy.distanceTo(playerX, playerZ);

        if (enemy.attackType === 'melee') {
            if (dist <= enemy.attackRange) {
                playerController.takeDamage(enemy.damage);
                this.soundManager.play('playerHit');
            }
        } else if (enemy.attackType === 'hitscan') {
            // Hitscan with accuracy falloff
            const accuracy = Math.max(0.3, 1 - dist / enemy.attackRange);
            // Always show tracer (even on miss, slightly offset)
            if (Math.random() < accuracy) {
                this.projectileManager.fireTracer(enemy.x, enemy.z, playerX, playerZ);
                playerController.takeDamage(enemy.damage);
                this.soundManager.play('playerHit');
            } else {
                // Missed shot - tracer goes slightly off target
                const missOffset = (Math.random() - 0.5) * 3;
                this.projectileManager.fireTracer(enemy.x, enemy.z, playerX + missOffset, playerZ + missOffset);
            }
        } else if (enemy.attackType === 'projectile' || enemy.attackType === 'multi') {
            // Fire projectile toward player
            const dx = playerX - enemy.x;
            const dz = playerZ - enemy.z;
            this.projectileManager.fire(enemy.x, 1.2, enemy.z, dx, dz, enemy.damage);
            this.soundManager.play('projectile');
        }
    }

    // Check if a point hits any enemy (for raycasting)
    checkHit(x, z, y, dist) {
        for (const enemy of this.enemies) {
            if (!enemy.isAlive()) continue;
            const ex = enemy.x;
            const ez = enemy.z;
            const eDist = MathUtils.distance2D(x, z, ex, ez);
            if (eDist < enemy.radius + 0.3) {
                // Vertical check
                if (y >= 0 && y <= enemy.height) {
                    return enemy;
                }
            }
        }
        return null;
    }

    damageEnemy(enemy, damage) {
        const wasAlive = enemy.isAlive();
        enemy.takeDamage(damage);

        this.soundManager.play('enemyHit');
        this.goreSystem.bloodBurst(enemy.x, enemy.height * 0.6, enemy.z, 0.5);

        if (wasAlive && !enemy.isAlive()) {
            this.killCount++;
            this.soundManager.play(enemy.data.deathSound);
            this.goreSystem.deathExplosion(enemy.x, enemy.height * 0.5, enemy.z);

            if (enemy.type === 'boss') {
                this.bossDefeated = true;
            }
        }
    }

    getInteractableNPC(playerX, playerZ, playerYaw) {
        for (const npc of this.npcs) {
            if (npc.canInteract(playerX, playerZ, playerYaw)) {
                return npc;
            }
        }
        return null;
    }

    destroy() {
        for (const enemy of this.enemies) {
            enemy.destroy(this.scene);
        }
        for (const npc of this.npcs) {
            npc.destroy(this.scene);
        }
        this.enemies = [];
        this.npcs = [];
    }
}
