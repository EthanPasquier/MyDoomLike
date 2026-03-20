// ============================================================
// PROJECTILE — Enemy projectiles (spheres, pooled)
// ============================================================
class ProjectileManager {
    constructor(scene, physics) {
        this.scene = scene;
        this.physics = physics;
        this.projectiles = [];

        // Shared geometry + material — bright yellow for visibility
        this.geometry = new THREE.SphereGeometry(CONST.PROJECTILE_RADIUS, 12, 12);
        this.material = new THREE.MeshBasicMaterial({ color: 0xFFEE00, transparent: true, opacity: 0.95 });
        this.glowMaterial = new THREE.MeshBasicMaterial({ color: 0xFFAA00, transparent: true, opacity: 0.35 });
    }

    fire(x, y, z, dirX, dirZ, damage) {
        const mesh = new THREE.Mesh(this.geometry, this.material);
        mesh.position.set(x, y || 1.0, z);

        // Glow
        const glow = new THREE.Mesh(
            new THREE.SphereGeometry(CONST.PROJECTILE_RADIUS * 2, 6, 6),
            this.glowMaterial
        );
        mesh.add(glow);

        this.scene.add(mesh);

        const len = Math.sqrt(dirX * dirX + dirZ * dirZ);
        this.projectiles.push({
            mesh,
            x, z,
            y: y || 1.0,
            dirX: dirX / len,
            dirZ: dirZ / len,
            speed: CONST.PROJECTILE_SPEED,
            damage: damage || CONST.PROJECTILE_DAMAGE,
            life: 5,
            trailTimer: 0,
        });
    }

    update(dt, playerX, playerY, playerZ, playerRadius, onPlayerHit) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.life -= dt;

            // Move
            p.x += p.dirX * p.speed * dt;
            p.z += p.dirZ * p.speed * dt;
            p.mesh.position.set(p.x, p.y, p.z);

            // Trail particles
            p.trailTimer -= dt;
            if (p.trailTimer <= 0) {
                p.trailTimer = 0.05;
                const trailGeo = new THREE.SphereGeometry(0.1, 4, 4);
                const trailMat = new THREE.MeshBasicMaterial({ color: 0xFFAA00, transparent: true, opacity: 0.6 });
                const trail = new THREE.Mesh(trailGeo, trailMat);
                trail.position.set(p.x, p.y, p.z);
                this.scene.add(trail);
                this._trails = this._trails || [];
                this._trails.push({ mesh: trail, material: trailMat, geometry: trailGeo, life: 0.3 });
            }

            // Check wall collision
            const cell = this.physics.worldToCell(p.x, p.z);
            if (this.physics.isSolid(cell.cellX, cell.cellZ)) {
                this._remove(i);
                continue;
            }

            // Check player collision
            const distToPlayer = MathUtils.distance2D(p.x, p.z, playerX, playerZ);
            if (distToPlayer < playerRadius + CONST.PROJECTILE_RADIUS) {
                if (onPlayerHit) onPlayerHit(p.damage);
                this._remove(i);
                continue;
            }

            // Timeout
            if (p.life <= 0) {
                this._remove(i);
            }
        }

        // Update trail particles
        if (this._trails) {
            for (let i = this._trails.length - 1; i >= 0; i--) {
                const t = this._trails[i];
                t.life -= dt;
                t.material.opacity = Math.max(0, (t.life / 0.3) * 0.6);
                t.mesh.scale.setScalar(Math.max(0.01, t.life / 0.3));
                if (t.life <= 0) {
                    this.scene.remove(t.mesh);
                    t.geometry.dispose();
                    t.material.dispose();
                    this._trails.splice(i, 1);
                }
            }
        }
    }

    _remove(index) {
        const p = this.projectiles[index];
        this.scene.remove(p.mesh);
        this.projectiles.splice(index, 1);
    }

    // Fire a visible tracer line from enemy to player (for hitscan attacks)
    fireTracer(fromX, fromZ, toX, toZ) {
        const y = 1.2;
        const points = [
            new THREE.Vector3(fromX, y, fromZ),
            new THREE.Vector3(toX, y, toZ),
        ];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: 0xFFFF44,
            transparent: true,
            opacity: 1.0,
            linewidth: 2,
        });
        const line = new THREE.Line(geometry, material);
        this.scene.add(line);

        this._tracers = this._tracers || [];
        this._tracers.push({ mesh: line, material, life: 0.15 });
    }

    // Update tracers (call from main update)
    updateTracers(dt) {
        if (!this._tracers) return;
        for (let i = this._tracers.length - 1; i >= 0; i--) {
            const t = this._tracers[i];
            t.life -= dt;
            t.material.opacity = Math.max(0, t.life / 0.15);
            if (t.life <= 0) {
                this.scene.remove(t.mesh);
                t.mesh.geometry.dispose();
                t.material.dispose();
                this._tracers.splice(i, 1);
            }
        }
    }

    clear() {
        for (const p of this.projectiles) {
            this.scene.remove(p.mesh);
        }
        this.projectiles = [];
        // Clear tracers too
        if (this._tracers) {
            for (const t of this._tracers) {
                this.scene.remove(t.mesh);
                t.mesh.geometry.dispose();
                t.material.dispose();
            }
            this._tracers = [];
        }
        // Clear trails too
        if (this._trails) {
            for (const t of this._trails) {
                this.scene.remove(t.mesh);
                t.geometry.dispose();
                t.material.dispose();
            }
            this._trails = [];
        }
    }
}
