// ============================================================
// MINIMAP — Canvas 2D overlay: grid + player + enemies
// ============================================================
class Minimap {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.grid = null;
        this.gridWidth = 0;
        this.gridHeight = 0;
        this.scale = CONST.MINIMAP_SCALE;
    }

    init() {
        this.canvas = document.createElement('canvas');
        this.canvas.width = CONST.MINIMAP_SIZE;
        this.canvas.height = CONST.MINIMAP_SIZE;
        this.canvas.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            border: 2px solid #444;
            z-index: 100;
            image-rendering: pixelated;
            opacity: 0.8;
        `;
        document.getElementById('hud-overlay').appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
    }

    setLevel(grid, width, height) {
        this.grid = grid;
        this.gridWidth = width;
        this.gridHeight = height;
        this.doors = [];
    }

    setDoors(doors) {
        this.doors = doors || [];
    }

    update(playerX, playerZ, playerYaw, cellSize, enemies) {
        if (!this.grid) return;

        const ctx = this.ctx;
        const size = CONST.MINIMAP_SIZE;
        const scale = this.scale;

        // Player position in cell coords
        const pcx = playerX / cellSize;
        const pcz = playerZ / cellSize;

        // Clear
        ctx.fillStyle = CONST.MINIMAP_BG_COLOR;
        ctx.fillRect(0, 0, size, size);

        // Center on player
        const halfCells = size / (2 * scale);

        // Draw walls
        ctx.fillStyle = CONST.MINIMAP_WALL_COLOR;
        for (let z = 0; z < this.gridHeight; z++) {
            for (let x = 0; x < this.gridWidth; x++) {
                if (this.grid[z][x] > 0) {
                    const sx = (x - pcx + halfCells) * scale;
                    const sz = (z - pcz + halfCells) * scale;
                    if (sx > -scale && sx < size + scale && sz > -scale && sz < size + scale) {
                        ctx.fillRect(sx, sz, scale, scale);
                    }
                }
            }
        }

        // Draw locked doors in key color
        if (this.doors) {
            for (const door of this.doors) {
                if (door.locked && door.keyType) {
                    const color = CONST.KEY_COLORS[door.keyType] || '#FFFF00';
                    const dx = door.cellX;
                    const dz = door.cellZ;
                    const sx = (dx - pcx + halfCells) * scale;
                    const sz = (dz - pcz + halfCells) * scale;
                    if (sx > -scale && sx < size + scale && sz > -scale && sz < size + scale) {
                        ctx.fillStyle = color;
                        ctx.fillRect(sx, sz, scale, scale);
                    }
                }
            }
        }

        // Draw enemies
        if (enemies) {
            ctx.fillStyle = CONST.MINIMAP_ENEMY_COLOR;
            for (const enemy of enemies) {
                if (!enemy.isAlive()) continue;
                const ex = enemy.x / cellSize;
                const ez = enemy.z / cellSize;
                const sx = (ex - pcx + halfCells) * scale;
                const sz = (ez - pcz + halfCells) * scale;
                if (sx > 0 && sx < size && sz > 0 && sz < size) {
                    ctx.fillRect(sx - 1, sz - 1, 3, 3);
                }
            }
        }

        // Draw player
        const cx = size / 2;
        const cz = size / 2;
        ctx.fillStyle = CONST.MINIMAP_PLAYER_COLOR;
        ctx.beginPath();
        ctx.arc(cx, cz, 3, 0, Math.PI * 2);
        ctx.fill();

        // Player direction indicator
        const dirLen = 8;
        const dx = -Math.sin(playerYaw) * dirLen;
        const dz = -Math.cos(playerYaw) * dirLen;
        ctx.strokeStyle = CONST.MINIMAP_PLAYER_COLOR;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cz);
        ctx.lineTo(cx + dx, cz + dz);
        ctx.stroke();
    }

    show() { if (this.canvas) this.canvas.style.display = 'block'; }
    hide() { if (this.canvas) this.canvas.style.display = 'none'; }
}
