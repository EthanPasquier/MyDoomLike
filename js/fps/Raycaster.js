// ============================================================
// RAYCASTER — Hitscan shotgun (pellets in cone), wall+enemy detection
// ============================================================
class Raycaster {
    constructor(physics) {
        this.physics = physics;
    }

    // Fire shotgun: multiple pellets in a cone
    // Returns array of hit results
    fireShotgun(originX, originY, originZ, yaw, pitch, enemyCheckFn) {
        const hits = [];
        const pellets = CONST.SHOTGUN_PELLETS;
        const spread = CONST.SHOTGUN_SPREAD;
        const range = CONST.SHOTGUN_RANGE;

        for (let i = 0; i < pellets; i++) {
            // Random spread
            const spreadYaw = yaw + MathUtils.randomRange(-spread, spread);
            const spreadPitch = pitch + MathUtils.randomRange(-spread, spread);

            // Direction in XZ plane
            const dirX = -Math.sin(spreadYaw);
            const dirZ = -Math.cos(spreadYaw);
            const dirY = Math.sin(spreadPitch);

            // Raycast in XZ (2D grid)
            const result = this.physics.raycast(
                originX, originZ,
                dirX, dirZ,
                range,
                (x, z, dist) => {
                    if (enemyCheckFn) {
                        // Calculate Y at this distance
                        const hitY = originY + dirY * dist;
                        return enemyCheckFn(x, z, hitY, dist);
                    }
                    return null;
                }
            );

            result.dirX = dirX;
            result.dirY = dirY;
            result.dirZ = dirZ;
            hits.push(result);
        }

        return hits;
    }

    // Single raycast for melee / use
    raycastSingle(originX, originZ, yaw, range, entityCheckFn) {
        const dirX = -Math.sin(yaw);
        const dirZ = -Math.cos(yaw);
        return this.physics.raycast(originX, originZ, dirX, dirZ, range, entityCheckFn);
    }

    // Check if point is near an NPC (for interaction)
    checkNPCInteraction(playerX, playerZ, yaw, npcs, range) {
        const dirX = -Math.sin(yaw);
        const dirZ = -Math.cos(yaw);

        let closest = null;
        let closestDist = range;

        for (const npc of npcs) {
            if (!npc.active) continue;
            const dx = npc.x - playerX;
            const dz = npc.z - playerZ;
            const dist = Math.sqrt(dx * dx + dz * dz);

            if (dist < closestDist) {
                // Check if roughly in front of player
                const dot = dx * dirX + dz * dirZ;
                if (dot > 0) {
                    closest = npc;
                    closestDist = dist;
                }
            }
        }

        return closest;
    }
}
