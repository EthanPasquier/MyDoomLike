// ============================================================
// LEVEL LOADER — Parse level data → build 3D scene
// ============================================================
class LevelLoader {
    constructor(renderer, physics, assets) {
        this.renderer = renderer;
        this.physics = physics;
        this.assets = assets;
        this.wallBuilder = new WallBuilder(assets);
        this.floorCeiling = new FloorCeiling(assets);

        this.doors = [];
        this.pickups = [];
        this.exitTrigger = null;
        this.currentLevel = null;
        this.trapRooms = [];
        this.enemyManager = null;
    }

    setEnemyManager(em) {
        this.enemyManager = em;
    }

    load(levelData) {
        this.currentLevel = levelData;

        // Clear previous
        this.renderer.clearScene();
        this.doors = [];
        this.pickups = [];
        this.trapRooms = [];

        // Set physics grid
        this.physics.setGrid(levelData.grid, levelData.width, levelData.height);

        // Set fog
        const amb = levelData.ambient;
        this.renderer.setFog(amb.fogColor, amb.fogNear, amb.fogFar);

        // Build walls
        this.wallBuilder.build(
            levelData.grid,
            levelData.width,
            levelData.height,
            levelData.cellSize,
            levelData.ceilingHeight,
            this.renderer.scene
        );

        // Build floor & ceiling
        this.floorCeiling.build(
            levelData.grid,
            levelData.width,
            levelData.height,
            levelData.cellSize,
            levelData.ceilingHeight,
            this.renderer.scene
        );

        // Create doors (with optional locked/keyType config)
        for (const doorData of levelData.doors) {
            const config = {};
            if (doorData.locked) config.locked = true;
            if (doorData.keyType) config.keyType = doorData.keyType;

            const door = new Door(
                doorData.cellX, doorData.cellZ,
                doorData.orientation,
                levelData.cellSize,
                levelData.ceilingHeight,
                this.assets,
                this.renderer.scene,
                config
            );
            this.doors.push(door);
        }

        // Setup door collision checks
        this.physics.setDoorCheck((cx, cz) => {
            return this.doors.some(d => d.cellX === cx && d.cellZ === cz);
        });
        this.physics.setDoorOpenCheck((cx, cz) => {
            const door = this.doors.find(d => d.cellX === cx && d.cellZ === cz);
            return door ? door.isOpen() : false;
        });

        // Create pickups
        for (const pData of levelData.pickups) {
            const pickup = new Pickup(
                pData.type, pData.cellX, pData.cellZ,
                levelData.cellSize, this.assets,
                this.renderer.scene
            );
            this.pickups.push(pickup);
        }

        // Create exit trigger (with visible marker)
        if (levelData.exit) {
            this.exitTrigger = new ExitTrigger(
                levelData.exit.cellX, levelData.exit.cellZ,
                levelData.cellSize, this.renderer.scene
            );
        } else {
            this.exitTrigger = null;
        }

        // Create trap rooms
        if (levelData.trapRooms) {
            for (const trConfig of levelData.trapRooms) {
                const trap = new TrapRoom(trConfig, this.doors, this.renderer.scene);
                trap.setCellSize(levelData.cellSize);
                this.trapRooms.push(trap);
            }
        }

        return levelData;
    }

    update(dt, playerCellX, playerCellZ) {
        // Update doors
        for (const door of this.doors) {
            door.update(dt);
        }

        // Update pickups
        for (const pickup of this.pickups) {
            pickup.update(dt);
        }

        // Update exit trigger animation
        if (this.exitTrigger) {
            this.exitTrigger.update(dt);
        }

        // Update trap rooms
        if (playerCellX !== undefined) {
            for (const trap of this.trapRooms) {
                trap.update(dt, playerCellX, playerCellZ);
            }
        }
    }

    tryUseDoor(playerX, playerZ, player) {
        for (const door of this.doors) {
            const doorX = (door.cellX + 0.5) * this.currentLevel.cellSize;
            const doorZ = (door.cellZ + 0.5) * this.currentLevel.cellSize;
            const dist = MathUtils.distance2D(playerX, playerZ, doorX, doorZ);
            if (dist < CONST.DOOR_USE_RANGE) {
                if (door.locked && door.keyType) {
                    if (player && player.hasKey(door.keyType)) {
                        door.unlock(this.renderer.scene);
                        return { opened: true };
                    } else {
                        return { blocked: true, keyType: door.keyType };
                    }
                }
                door.interact();
                return { opened: true };
            }
        }
        return null;
    }

    checkPickups(player, weaponManager) {
        for (const pickup of this.pickups) {
            if (!pickup.active) continue;
            if (pickup.isKey) {
                const dist = MathUtils.distance2D(player.x, player.z, pickup.x, pickup.z);
                if (dist < CONST.PICKUP_RADIUS) {
                    player.addKey(pickup.type);
                    pickup.active = false;
                    pickup.sprite.visible = false;
                }
            } else if (pickup.type === 'ammo_shells') {
                const dist = MathUtils.distance2D(player.x, player.z, pickup.x, pickup.z);
                if (dist < CONST.PICKUP_RADIUS && weaponManager.canPickupAmmo()) {
                    weaponManager.addAmmo(pickup.getAmmoAmount());
                    pickup.active = false;
                    pickup.sprite.visible = false;
                }
            } else {
                pickup.collect(player);
            }
        }
    }

    checkExit(playerX, playerZ) {
        if (this.exitTrigger) {
            return this.exitTrigger.check(playerX, playerZ);
        }
        return false;
    }

    destroy() {
        for (const door of this.doors) {
            door.destroy(this.renderer.scene);
        }
        for (const pickup of this.pickups) {
            pickup.destroy(this.renderer.scene);
        }
        if (this.exitTrigger) {
            this.exitTrigger.destroy(this.renderer.scene);
            this.exitTrigger = null;
        }
        this.doors = [];
        this.pickups = [];
        this.trapRooms = [];
    }
}
