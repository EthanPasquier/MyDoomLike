// ============================================================
// GORE SYSTEM — Blood particles, gibs, decals on walls
// ============================================================
class GoreSystem {
    constructor(scene, particleSystem) {
        this.scene = scene;
        this.particleSystem = particleSystem;
    }

    // Spawn blood burst at position
    bloodBurst(x, y, z, intensity) {
        const count = Math.floor(CONST.GORE_PARTICLE_COUNT * (intensity || 1));
        for (let i = 0; i < count; i++) {
            this.particleSystem.emit({
                x: x + MathUtils.randomRange(-0.2, 0.2),
                y: y + MathUtils.randomRange(-0.2, 0.2),
                z: z + MathUtils.randomRange(-0.2, 0.2),
                vx: MathUtils.randomRange(-CONST.GORE_PARTICLE_SPEED, CONST.GORE_PARTICLE_SPEED) * 0.5,
                vy: MathUtils.randomRange(1, CONST.GORE_PARTICLE_SPEED),
                vz: MathUtils.randomRange(-CONST.GORE_PARTICLE_SPEED, CONST.GORE_PARTICLE_SPEED) * 0.5,
                life: MathUtils.randomRange(0.5, CONST.GORE_LIFETIME),
                color: Math.random() < 0.5 ? 0xAA0000 : 0x880000,
                size: MathUtils.randomRange(0.05, 0.15),
                gravity: -15,
            });
        }
    }

    // Death explosion (bigger burst)
    deathExplosion(x, y, z) {
        this.bloodBurst(x, y, z, 2.0);

        // Add gibs (larger particles)
        for (let i = 0; i < 5; i++) {
            this.particleSystem.emit({
                x: x,
                y: y + 0.5,
                z: z,
                vx: MathUtils.randomRange(-6, 6),
                vy: MathUtils.randomRange(3, 10),
                vz: MathUtils.randomRange(-6, 6),
                life: MathUtils.randomRange(1, 2.5),
                color: Math.random() < 0.3 ? 0xDD4444 : 0x880000,
                size: MathUtils.randomRange(0.1, 0.25),
                gravity: -12,
            });
        }
    }

    // Wall hit spark
    wallHit(x, y, z) {
        for (let i = 0; i < 5; i++) {
            this.particleSystem.emit({
                x: x,
                y: y,
                z: z,
                vx: MathUtils.randomRange(-3, 3),
                vy: MathUtils.randomRange(0, 4),
                vz: MathUtils.randomRange(-3, 3),
                life: MathUtils.randomRange(0.2, 0.5),
                color: 0xCCAA88,
                size: 0.05,
                gravity: -10,
            });
        }
    }

    // Muzzle flash particles
    muzzleFlash(x, y, z, dirX, dirZ) {
        for (let i = 0; i < 3; i++) {
            this.particleSystem.emit({
                x: x + dirX * 0.5,
                y: y,
                z: z + dirZ * 0.5,
                vx: dirX * 5 + MathUtils.randomRange(-1, 1),
                vy: MathUtils.randomRange(-0.5, 0.5),
                vz: dirZ * 5 + MathUtils.randomRange(-1, 1),
                life: 0.1,
                color: 0xFFAA00,
                size: 0.15,
                gravity: 0,
            });
        }
    }
}
