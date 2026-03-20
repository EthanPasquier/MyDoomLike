// ============================================================
// PHYSICS — AABB grid collision, gravity, wall sliding
// ============================================================
class Physics {
    constructor() {
        this.grid = null;
        this.gridWidth = 0;
        this.gridHeight = 0;
        this.cellSize = CONST.CELL_SIZE;
    }

    setGrid(grid, width, height) {
        this.grid = grid;
        this.gridWidth = width;
        this.gridHeight = height;
    }

    // Check if a grid cell is solid (wall)
    isSolid(cellX, cellZ) {
        if (cellX < 0 || cellX >= this.gridWidth || cellZ < 0 || cellZ >= this.gridHeight) {
            return true;
        }
        return this.grid[cellZ][cellX] > 0;
    }

    // Check if a grid cell is a door (managed externally, check via callback)
    isDoorAt(cellX, cellZ) {
        if (this._doorCheck) {
            return this._doorCheck(cellX, cellZ);
        }
        return false;
    }

    setDoorCheck(fn) {
        this._doorCheck = fn;
    }

    // World position to cell coordinates
    worldToCell(x, z) {
        return {
            cellX: Math.floor(x / this.cellSize),
            cellZ: Math.floor(z / this.cellSize),
        };
    }

    cellToWorld(cellX, cellZ) {
        return {
            x: (cellX + 0.5) * this.cellSize,
            z: (cellZ + 0.5) * this.cellSize,
        };
    }

    // Move an entity with sliding collision
    // Returns new position after collision resolution
    moveWithCollision(x, z, dx, dz, radius) {
        let newX = x + dx;
        let newZ = z + dz;

        // Try X movement
        if (this._checkCollision(newX, z, radius)) {
            // Slide along Z only
            newX = x;
        }

        // Try Z movement
        if (this._checkCollision(newX, newZ, radius)) {
            // Slide along X only
            newZ = z;
        }

        // Corner case: if both axes blocked, don't move
        if (this._checkCollision(newX, newZ, radius)) {
            return { x: x, z: z };
        }

        return { x: newX, z: newZ };
    }

    _checkCollision(x, z, radius) {
        // Check all cells the entity's AABB overlaps
        const minCX = Math.floor((x - radius) / this.cellSize);
        const maxCX = Math.floor((x + radius) / this.cellSize);
        const minCZ = Math.floor((z - radius) / this.cellSize);
        const maxCZ = Math.floor((z + radius) / this.cellSize);

        for (let cz = minCZ; cz <= maxCZ; cz++) {
            for (let cx = minCX; cx <= maxCX; cx++) {
                if (this.isSolid(cx, cz) || this.isDoorClosed(cx, cz)) {
                    // AABB overlap test with cell
                    const cellMinX = cx * this.cellSize;
                    const cellMaxX = cellMinX + this.cellSize;
                    const cellMinZ = cz * this.cellSize;
                    const cellMaxZ = cellMinZ + this.cellSize;

                    // Circle vs AABB
                    const closestX = MathUtils.clamp(x, cellMinX, cellMaxX);
                    const closestZ = MathUtils.clamp(z, cellMinZ, cellMaxZ);
                    const distSq = (x - closestX) ** 2 + (z - closestZ) ** 2;

                    if (distSq < radius * radius) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    isDoorOpen(cx, cz) {
        if (this._doorOpenCheck) {
            return this._doorOpenCheck(cx, cz);
        }
        return false;
    }

    isDoorClosed(cx, cz) {
        return this.isDoorAt(cx, cz) && !this.isDoorOpen(cx, cz);
    }

    setDoorOpenCheck(fn) {
        this._doorOpenCheck = fn;
    }

    // Raycast for hitscan weapons
    // Returns { hit: bool, point: {x,z}, distance: number, cellX, cellZ, entity }
    raycast(originX, originZ, dirX, dirZ, maxDist, entityCheckFn) {
        const step = 0.5;
        let dist = 0;
        let x = originX;
        let z = originZ;
        const len = Math.sqrt(dirX * dirX + dirZ * dirZ);
        const ndx = dirX / len;
        const ndz = dirZ / len;

        while (dist < maxDist) {
            x += ndx * step;
            z += ndz * step;
            dist += step;

            // Check wall
            const cell = this.worldToCell(x, z);
            if (this.isSolid(cell.cellX, cell.cellZ) || this.isDoorClosed(cell.cellX, cell.cellZ)) {
                return { hit: true, point: { x, z }, distance: dist, cellX: cell.cellX, cellZ: cell.cellZ, entity: null };
            }

            // Check entities
            if (entityCheckFn) {
                const ent = entityCheckFn(x, z, dist);
                if (ent) {
                    return { hit: true, point: { x, z }, distance: dist, entity: ent };
                }
            }
        }

        return { hit: false, distance: maxDist };
    }

    // Line of sight check (no entity checking, just walls)
    hasLineOfSight(x1, z1, x2, z2) {
        const dx = x2 - x1;
        const dz = z2 - z1;
        const dist = Math.sqrt(dx * dx + dz * dz);
        const result = this.raycast(x1, z1, dx, dz, dist, null);
        return !result.hit || result.distance >= dist - 0.5;
    }
}
