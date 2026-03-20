// ============================================================
// DOOR — Sliding door: E to open, states open/closed/opening/closing
// Supports locked doors requiring keys
// ============================================================
class Door {
    constructor(cellX, cellZ, orientation, cellSize, wallHeight, assets, scene, config = {}) {
        this.cellX = cellX;
        this.cellZ = cellZ;
        this.orientation = orientation; // 'ns' or 'ew'
        this.state = 'closed'; // closed, opening, open, closing
        this.progress = 0; // 0 = closed, 1 = open
        this.openTimer = 0;
        this.cellSize = cellSize;
        this.wallHeight = wallHeight;

        // Locked door support
        this.locked = config.locked || false;
        this.keyType = config.keyType || null;

        // Create door mesh
        const geo = new THREE.BoxGeometry(
            orientation === 'ns' ? cellSize * 0.1 : cellSize,
            wallHeight,
            orientation === 'ns' ? cellSize : cellSize * 0.1
        );
        this.mesh = new THREE.Mesh(geo, assets.materials.door);
        this.closedX = (cellX + 0.5) * cellSize;
        this.closedZ = (cellZ + 0.5) * cellSize;
        this.mesh.position.set(this.closedX, wallHeight / 2, this.closedZ);
        scene.add(this.mesh);

        // Colored bar for locked doors
        this.lockBar = null;
        if (this.locked && this.keyType) {
            const barGeo = new THREE.BoxGeometry(
                orientation === 'ns' ? cellSize * 0.15 : cellSize * 0.6,
                wallHeight * 0.08,
                orientation === 'ns' ? cellSize * 0.6 : cellSize * 0.15
            );
            const color = CONST.KEY_COLORS[this.keyType] || '#FFFFFF';
            const barMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color) });
            this.lockBar = new THREE.Mesh(barGeo, barMat);
            this.lockBar.position.set(this.closedX, wallHeight * 0.65, this.closedZ);
            scene.add(this.lockBar);
        }
    }

    update(dt) {
        switch (this.state) {
            case 'opening':
                this.progress += dt * CONST.DOOR_SPEED;
                if (this.progress >= 1) {
                    this.progress = 1;
                    this.state = 'open';
                    this.openTimer = CONST.DOOR_OPEN_TIME;
                }
                break;
            case 'open':
                this.openTimer -= dt;
                if (this.openTimer <= 0) {
                    this.state = 'closing';
                }
                break;
            case 'closing':
                this.progress -= dt * CONST.DOOR_SPEED;
                if (this.progress <= 0) {
                    this.progress = 0;
                    this.state = 'closed';
                }
                break;
        }

        // Slide the door up (Doom style vertical open)
        this.mesh.position.y = (this.wallHeight / 2) + this.progress * this.wallHeight;
        if (this.lockBar) {
            this.lockBar.position.y = (this.wallHeight * 0.65) + this.progress * this.wallHeight;
        }
    }

    interact() {
        if (this.locked) {
            return { blocked: true, keyType: this.keyType };
        }
        if (this.state === 'closed') {
            this.state = 'opening';
        } else if (this.state === 'open') {
            this.openTimer = CONST.DOOR_OPEN_TIME; // Reset timer
        }
        return null;
    }

    unlock(scene) {
        this.locked = false;
        if (this.lockBar) {
            scene.remove(this.lockBar);
            if (this.lockBar.geometry) this.lockBar.geometry.dispose();
            if (this.lockBar.material) this.lockBar.material.dispose();
            this.lockBar = null;
        }
        // Open the door after unlocking
        if (this.state === 'closed') {
            this.state = 'opening';
        }
    }

    lock() {
        this.locked = true;
        // Force close
        this.state = 'closing';
    }

    isOpen() {
        return this.progress > 0.8;
    }

    destroy(scene) {
        scene.remove(this.mesh);
        if (this.mesh.geometry) this.mesh.geometry.dispose();
        if (this.lockBar) {
            scene.remove(this.lockBar);
            if (this.lockBar.geometry) this.lockBar.geometry.dispose();
            if (this.lockBar.material) this.lockBar.material.dispose();
        }
    }
}
