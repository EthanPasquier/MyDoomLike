// ============================================================
// BILLBOARD — Sprite always facing camera + animation frames
// ============================================================
class Billboard {
    constructor(scene, canvasFrames, width, height) {
        this.frames = [];
        this.currentFrame = 0;

        // Convert canvases to textures
        for (const canvas of canvasFrames) {
            const tex = new THREE.CanvasTexture(canvas);
            tex.magFilter = THREE.NearestFilter;
            tex.minFilter = THREE.NearestFilter;
            this.frames.push(tex);
        }

        // Create sprite
        const material = new THREE.SpriteMaterial({
            map: this.frames[0],
            transparent: true,
        });
        this.sprite = new THREE.Sprite(material);
        this.sprite.scale.set(width, height, 1);
        scene.add(this.sprite);
    }

    setFrame(index) {
        if (index !== this.currentFrame && index < this.frames.length) {
            this.currentFrame = index;
            this.sprite.material.map = this.frames[index];
            this.sprite.material.needsUpdate = true;
        }
    }

    setPosition(x, y, z) {
        this.sprite.position.set(x, y, z);
    }

    setVisible(visible) {
        this.sprite.visible = visible;
    }

    setOpacity(opacity) {
        this.sprite.material.opacity = opacity;
        this.sprite.material.transparent = opacity < 1;
    }

    setScale(w, h) {
        this.sprite.scale.set(w, h, 1);
    }

    destroy(scene) {
        scene.remove(this.sprite);
        this.sprite.material.dispose();
        for (const tex of this.frames) {
            tex.dispose();
        }
    }
}
