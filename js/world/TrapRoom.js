// ============================================================
// TRAP ROOM — State machine: armed → triggered → cleared
// Locks doors, spawns enemies, unlocks when all dead
// ============================================================
class TrapRoom {
    constructor(config, doors, scene) {
        this.id = config.id;
        this.triggerZone = config.triggerZone; // {x1, z1, x2, z2} in cell coords
        this.doorCells = config.doors || [];   // [{cellX, cellZ}]
        this.enemyDefs = config.enemies || []; // [{type, cellX, cellZ}]
        this.state = 'armed'; // armed, triggering, triggered, cleared
        this.triggerTimer = 0;
        this.checkTimer = 0;
        this.spawnedEnemies = [];
        this.doors = doors;   // Reference to all level doors
        this.scene = scene;
        this.enemyManager = null;
        this.cellSize = CONST.CELL_SIZE;
    }

    setEnemyManager(em) {
        this.enemyManager = em;
    }

    setCellSize(cellSize) {
        this.cellSize = cellSize;
    }

    update(dt, playerCellX, playerCellZ) {
        switch (this.state) {
            case 'armed':
                if (this._isInZone(playerCellX, playerCellZ)) {
                    this.state = 'triggering';
                    this.triggerTimer = CONST.TRAP_LOCK_DELAY;
                }
                break;

            case 'triggering':
                this.triggerTimer -= dt;
                if (this.triggerTimer <= 0) {
                    this._trigger();
                }
                break;

            case 'triggered':
                this.checkTimer -= dt;
                if (this.checkTimer <= 0) {
                    this.checkTimer = CONST.TRAP_CHECK_INTERVAL;
                    if (this._allEnemiesDead()) {
                        this._clear();
                    }
                }
                break;

            case 'cleared':
                break;
        }
    }

    _isInZone(cellX, cellZ) {
        const z = this.triggerZone;
        return cellX >= z.x1 && cellX <= z.x2 && cellZ >= z.z1 && cellZ <= z.z2;
    }

    _trigger() {
        this.state = 'triggered';
        this.checkTimer = CONST.TRAP_CHECK_INTERVAL;

        // Lock the doors
        for (const dc of this.doorCells) {
            const door = this.doors.find(d => d.cellX === dc.cellX && d.cellZ === dc.cellZ);
            if (door) {
                door.lock();
            }
        }

        // Spawn enemies
        if (this.enemyManager) {
            for (const eDef of this.enemyDefs) {
                const enemy = this.enemyManager.spawnEnemy(eDef.type, eDef.cellX, eDef.cellZ, this.cellSize);
                if (enemy) {
                    enemy.state = 'chase'; // Immediately aggressive
                    this.spawnedEnemies.push(enemy);
                }
            }
        }
    }

    _allEnemiesDead() {
        return this.spawnedEnemies.length > 0 &&
            this.spawnedEnemies.every(e => !e.isAlive());
    }

    _clear() {
        this.state = 'cleared';

        // Unlock the doors
        for (const dc of this.doorCells) {
            const door = this.doors.find(d => d.cellX === dc.cellX && d.cellZ === dc.cellZ);
            if (door) {
                door.locked = false;
                // Open the doors
                if (door.state === 'closed' || door.state === 'closing') {
                    door.state = 'opening';
                }
            }
        }
    }
}
