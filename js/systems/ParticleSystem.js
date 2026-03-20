// ============================================================
// PARTICLE SYSTEM — Generic emitter (THREE.Points), gravity, pool
// ============================================================
class ParticleSystem {
    constructor(scene, maxParticles) {
        this.scene = scene;
        this.maxParticles = maxParticles || 500;
        this.particles = [];

        // Use individual sprites for simplicity and visual quality
        this.meshes = [];
        this.geometry = new THREE.BoxGeometry(1, 1, 1);
    }

    emit(opts) {
        if (this.particles.length >= this.maxParticles) {
            // Reuse oldest
            const old = this.particles.shift();
            this.scene.remove(old.mesh);
        }

        const material = new THREE.MeshBasicMaterial({
            color: opts.color || 0xFF0000,
            transparent: true,
            opacity: 1,
        });
        const mesh = new THREE.Mesh(this.geometry, material);
        mesh.scale.set(opts.size || 0.1, opts.size || 0.1, opts.size || 0.1);
        mesh.position.set(opts.x, opts.y, opts.z);
        this.scene.add(mesh);

        this.particles.push({
            mesh,
            material,
            vx: opts.vx || 0,
            vy: opts.vy || 0,
            vz: opts.vz || 0,
            life: opts.life || 1,
            maxLife: opts.life || 1,
            gravity: opts.gravity || -10,
        });
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;

            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                p.material.dispose();
                this.particles.splice(i, 1);
                continue;
            }

            // Physics
            p.vy += p.gravity * dt;
            p.mesh.position.x += p.vx * dt;
            p.mesh.position.y += p.vy * dt;
            p.mesh.position.z += p.vz * dt;

            // Floor collision
            if (p.mesh.position.y < 0.05) {
                p.mesh.position.y = 0.05;
                p.vy = 0;
                p.vx *= 0.8;
                p.vz *= 0.8;
            }

            // Fade out
            p.material.opacity = p.life / p.maxLife;
        }
    }

    clear() {
        for (const p of this.particles) {
            this.scene.remove(p.mesh);
            p.material.dispose();
        }
        this.particles = [];
    }
}
