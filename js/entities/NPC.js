// ============================================================
// NPC — Non-hostile billboard, [E] prompt, triggers dialogue
// ============================================================
class NPC extends Entity {
    constructor(id, cellX, cellZ, dialogueKey, cellSize, assets, scene) {
        const x = (cellX + 0.5) * cellSize;
        const z = (cellZ + 0.5) * cellSize;
        super(x, z, 999);

        this.id = id;
        this.dialogueKey = dialogueKey;
        this.interacted = false;
        this.interactRange = CONST.DOOR_USE_RANGE * 1.5; // ~1 cell away
        this.height = 1.8;

        // Billboard
        const canvas = assets.generateNPCSprite();
        this.billboard = new Billboard(scene, [canvas], 1.0, 1.8);
        this.billboard.setPosition(x, 0.9, z);
    }

    canInteract(playerX, playerZ, playerYaw) {
        if (!this.active) return false;
        const dist = this.distanceTo(playerX, playerZ);
        if (dist > this.interactRange) return false;

        // Check if player is roughly facing NPC
        // Camera forward is (-sin(yaw), -cos(yaw)), so angle to NPC must match
        const angleToNPC = Math.atan2(-(this.x - playerX), -(this.z - playerZ));
        const angleDiff = Math.abs(MathUtils.normalizeAngle(playerYaw - angleToNPC));
        return angleDiff < Math.PI / 2;
    }

    update(dt) {
        // NPCs just bob slightly
    }

    destroy(scene) {
        this.billboard.destroy(scene);
    }
}
