// ============================================================
// WEAPON SPRITE — Sprite overlay at bottom of screen (ortho)
// ============================================================
class WeaponSprite {
    constructor(weaponScene) {
        this.scene = weaponScene;
        this.sprite = null;
        this.frames = {};
        this.currentFrame = 'idle';
        this.bobTimer = 0;
        this.baseY = -CONST.RENDER_HEIGHT / 2 + 120;
        this.baseX = 0;
        this.swayX = 0;
        this.swayY = 0;
        this.recoilY = 0;
    }

    setWeapon(frameCanvases) {
        // Remove previous
        if (this.sprite) {
            this.scene.remove(this.sprite);
            this.sprite.material.dispose();
        }

        this.frames = {};
        for (const key in frameCanvases) {
            const tex = new THREE.CanvasTexture(frameCanvases[key]);
            tex.magFilter = THREE.NearestFilter;
            tex.minFilter = THREE.NearestFilter;
            this.frames[key] = tex;
        }

        const mat = new THREE.SpriteMaterial({
            map: this.frames.idle,
            transparent: true,
            depthTest: false,
        });
        this.sprite = new THREE.Sprite(mat);
        this.sprite.scale.set(200, 200, 1);
        this.sprite.position.set(this.baseX, this.baseY, 0);
        this.scene.add(this.sprite);
    }

    setFrame(frameName) {
        if (this.frames[frameName] && frameName !== this.currentFrame) {
            this.currentFrame = frameName;
            this.sprite.material.map = this.frames[frameName];
            this.sprite.material.needsUpdate = true;
        }
    }

    addRecoil(amount) {
        this.recoilY = amount;
    }

    update(dt, isMoving) {
        if (!this.sprite) return;

        // Weapon sway/bob
        if (isMoving) {
            this.bobTimer += dt * 10;
            this.swayX = Math.sin(this.bobTimer) * 8;
            this.swayY = Math.abs(Math.cos(this.bobTimer)) * 6;
        } else {
            this.bobTimer = 0;
            this.swayX = MathUtils.lerp(this.swayX, 0, dt * 8);
            this.swayY = MathUtils.lerp(this.swayY, 0, dt * 8);
        }

        // Recoil recovery
        this.recoilY = MathUtils.lerp(this.recoilY, 0, dt * 6);

        this.sprite.position.x = this.baseX + this.swayX;
        this.sprite.position.y = this.baseY + this.swayY + this.recoilY;
    }
}
