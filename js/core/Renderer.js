// ============================================================
// RENDERER — Three.js WebGLRenderer, Scene, fog, resize
// ============================================================
class Renderer {
    constructor() {
        this.renderer = null;
        this.scene = null;
        this.weaponScene = null;
        this.weaponCamera = null;
        this.container = null;
    }

    init() {
        this.container = document.getElementById('game-container');

        // Main renderer at internal resolution
        this.renderer = new THREE.WebGLRenderer({ antialias: false });
        this.renderer.setSize(CONST.RENDER_WIDTH, CONST.RENDER_HEIGHT);
        this.renderer.setPixelRatio(1);
        this.renderer.autoClear = false;
        this.renderer.shadowMap.enabled = false;
        this.renderer.domElement.style.width = '100%';
        this.renderer.domElement.style.height = '100%';
        this.renderer.domElement.style.imageRendering = 'pixelated';
        this.renderer.domElement.id = 'game-canvas';
        this.container.appendChild(this.renderer.domElement);

        // Main scene
        this.scene = new THREE.Scene();

        // Weapon overlay scene (rendered on top)
        this.weaponScene = new THREE.Scene();
        this.weaponCamera = new THREE.OrthographicCamera(
            -CONST.RENDER_WIDTH / 2, CONST.RENDER_WIDTH / 2,
            CONST.RENDER_HEIGHT / 2, -CONST.RENDER_HEIGHT / 2,
            0.1, 10
        );
        this.weaponCamera.position.z = 1;

        // Ambient light
        const ambient = new THREE.AmbientLight(0x666666);
        this.scene.add(ambient);

        // Directional light (slightly warm)
        const dirLight = new THREE.DirectionalLight(0xFFEECC, 0.5);
        dirLight.position.set(5, 10, 5);
        this.scene.add(dirLight);

        // Handle resize
        window.addEventListener('resize', () => this._onResize());
    }

    setFog(color, near, far) {
        this.scene.fog = new THREE.Fog(color, near, far);
        this.scene.background = new THREE.Color(color);
    }

    render(camera) {
        this.renderer.clear();
        this.renderer.render(this.scene, camera);
        this.renderer.clearDepth();
        this.renderer.render(this.weaponScene, this.weaponCamera);
    }

    clearScene() {
        while (this.scene.children.length > 0) {
            const child = this.scene.children[0];
            this.scene.remove(child);
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(m => m.dispose());
                } else {
                    child.material.dispose();
                }
            }
        }

        while (this.weaponScene.children.length > 0) {
            this.weaponScene.remove(this.weaponScene.children[0]);
        }

        // Re-add lights
        const ambient = new THREE.AmbientLight(0x666666);
        this.scene.add(ambient);
        const dirLight = new THREE.DirectionalLight(0xFFEECC, 0.5);
        dirLight.position.set(5, 10, 5);
        this.scene.add(dirLight);
    }

    getDomElement() {
        return this.renderer.domElement;
    }

    _onResize() {
        // Canvas stretches via CSS, internal resolution stays fixed
    }
}
