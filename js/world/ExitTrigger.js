// ============================================================
// EXIT TRIGGER — Glowing green marker + trigger zone
// ============================================================
class ExitTrigger {
    constructor(cellX, cellZ, cellSize, scene) {
        this.cellX = cellX;
        this.cellZ = cellZ;
        this.x = (cellX + 0.5) * cellSize;
        this.z = (cellZ + 0.5) * cellSize;
        this.radius = cellSize * 0.6;
        this.active = true;
        this.time = 0;

        // Visible exit marker — glowing green pillar
        if (scene) {
            const geo = new THREE.CylinderGeometry(0.4, 0.6, 3, 8);
            const mat = new THREE.MeshBasicMaterial({ color: 0x00FF44, transparent: true, opacity: 0.7 });
            this.pillar = new THREE.Mesh(geo, mat);
            this.pillar.position.set(this.x, 1.5, this.z);
            scene.add(this.pillar);

            // Ground ring
            const ringGeo = new THREE.RingGeometry(1.0, 1.5, 16);
            const ringMat = new THREE.MeshBasicMaterial({ color: 0x00FF44, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
            this.ring = new THREE.Mesh(ringGeo, ringMat);
            this.ring.rotation.x = -Math.PI / 2;
            this.ring.position.set(this.x, 0.05, this.z);
            scene.add(this.ring);

            // Point light
            this.light = new THREE.PointLight(0x00FF44, 1, 12);
            this.light.position.set(this.x, 2, this.z);
            scene.add(this.light);
        }
    }

    update(dt) {
        this.time += dt;
        if (this.pillar) {
            // Pulse effect
            const pulse = 0.5 + Math.sin(this.time * 3) * 0.3;
            this.pillar.material.opacity = pulse;
            this.pillar.rotation.y += dt * 1.5;
        }
        if (this.ring) {
            this.ring.material.opacity = 0.3 + Math.sin(this.time * 2) * 0.2;
        }
        if (this.light) {
            this.light.intensity = 0.6 + Math.sin(this.time * 3) * 0.4;
        }
    }

    check(playerX, playerZ) {
        if (!this.active) return false;
        const dist = MathUtils.distance2D(playerX, playerZ, this.x, this.z);
        return dist < this.radius;
    }

    destroy(scene) {
        if (scene) {
            if (this.pillar) scene.remove(this.pillar);
            if (this.ring) scene.remove(this.ring);
            if (this.light) scene.remove(this.light);
        }
    }
}
