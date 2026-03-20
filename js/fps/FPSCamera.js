// ============================================================
// FPS CAMERA — PerspectiveCamera, mouse look, head bob
// ============================================================
class FPSCamera {
    constructor() {
        this.camera = new THREE.PerspectiveCamera(
            CONST.FOV,
            CONST.RENDER_WIDTH / CONST.RENDER_HEIGHT,
            CONST.NEAR,
            CONST.FAR
        );
        this.yaw = 0;
        this.pitch = 0;
        this.headBobTimer = 0;
        this.headBobOffset = 0;
        this.recoilOffset = 0;
    }

    init(x, y, z, angle) {
        this.camera.position.set(x, y, z);
        this.yaw = angle || 0;
        this.pitch = 0;
        this.headBobTimer = 0;
    }

    update(dt, input, isMoving) {
        // Mouse look
        if (input.pointerLocked) {
            this.yaw -= input.mouseDX * CONST.MOUSE_SENSITIVITY;
            this.pitch -= input.mouseDY * CONST.MOUSE_SENSITIVITY;
            this.pitch = MathUtils.clamp(this.pitch, -Math.PI / 2.2, Math.PI / 2.2);
        }

        // Head bob
        if (isMoving) {
            this.headBobTimer += dt * CONST.HEAD_BOB_SPEED;
            this.headBobOffset = Math.sin(this.headBobTimer) * CONST.HEAD_BOB_AMOUNT;
        } else {
            this.headBobOffset = MathUtils.lerp(this.headBobOffset, 0, dt * 10);
            this.headBobTimer = 0;
        }

        // Recoil recovery
        this.recoilOffset = MathUtils.lerp(this.recoilOffset, 0, dt * 8);

        // Apply rotation
        const euler = new THREE.Euler(this.pitch + this.recoilOffset, this.yaw, 0, 'YXZ');
        this.camera.quaternion.setFromEuler(euler);
    }

    setPosition(x, y, z) {
        this.camera.position.set(x, y + this.headBobOffset, z);
    }

    addRecoil(amount) {
        this.recoilOffset += amount;
    }

    getForward() {
        const dir = new THREE.Vector3(0, 0, -1);
        dir.applyQuaternion(this.camera.quaternion);
        return dir;
    }

    getForwardXZ() {
        return {
            x: -Math.sin(this.yaw),
            z: -Math.cos(this.yaw),
        };
    }

    getRightXZ() {
        return {
            x: Math.cos(this.yaw),
            z: -Math.sin(this.yaw),
        };
    }
}
