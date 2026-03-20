// ============================================================
// INPUT — Keyboard + Pointer Lock API + mouse deltas
// ============================================================
class Input {
    constructor() {
        this.keys = {};
        this.mouseDown = false;
        this.mouseDX = 0;
        this.mouseDY = 0;
        this.pointerLocked = false;
        this._pendingDX = 0;
        this._pendingDY = 0;

        this._onKeyDown = this._onKeyDown.bind(this);
        this._onKeyUp = this._onKeyUp.bind(this);
        this._onMouseDown = this._onMouseDown.bind(this);
        this._onMouseUp = this._onMouseUp.bind(this);
        this._onMouseMove = this._onMouseMove.bind(this);
        this._onPointerLockChange = this._onPointerLockChange.bind(this);
    }

    init() {
        document.addEventListener('keydown', this._onKeyDown);
        document.addEventListener('keyup', this._onKeyUp);
        document.addEventListener('mousedown', this._onMouseDown);
        document.addEventListener('mouseup', this._onMouseUp);
        document.addEventListener('mousemove', this._onMouseMove);
        document.addEventListener('pointerlockchange', this._onPointerLockChange);
    }

    requestPointerLock(element) {
        element.requestPointerLock();
    }

    exitPointerLock() {
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }
    }

    update() {
        this.mouseDX = this._pendingDX;
        this.mouseDY = this._pendingDY;
        this._pendingDX = 0;
        this._pendingDY = 0;
    }

    isKeyDown(key) {
        return !!this.keys[key.toLowerCase()];
    }

    isKeyPressed(key) {
        const k = key.toLowerCase();
        if (this.keys[k] && !this.keys[k + '_prev']) {
            return true;
        }
        return false;
    }

    postUpdate() {
        for (const key in this.keys) {
            if (!key.endsWith('_prev')) {
                this.keys[key + '_prev'] = this.keys[key];
            }
        }
    }

    _onKeyDown(e) {
        this.keys[e.key.toLowerCase()] = true;
        // Prevent default for game keys
        if (['w','a','s','d','z','q',' ','e','escape','1','2'].includes(e.key.toLowerCase())) {
            e.preventDefault();
        }
    }

    _onKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
        this.keys[e.key.toLowerCase() + '_prev'] = false;
    }

    _onMouseDown(e) {
        if (e.button === 0) this.mouseDown = true;
    }

    _onMouseUp(e) {
        if (e.button === 0) this.mouseDown = false;
    }

    _onMouseMove(e) {
        if (this.pointerLocked) {
            this._pendingDX += e.movementX;
            this._pendingDY += e.movementY;
        }
    }

    _onPointerLockChange() {
        this.pointerLocked = !!document.pointerLockElement;
    }

    destroy() {
        document.removeEventListener('keydown', this._onKeyDown);
        document.removeEventListener('keyup', this._onKeyUp);
        document.removeEventListener('mousedown', this._onMouseDown);
        document.removeEventListener('mouseup', this._onMouseUp);
        document.removeEventListener('mousemove', this._onMouseMove);
        document.removeEventListener('pointerlockchange', this._onPointerLockChange);
    }
}
