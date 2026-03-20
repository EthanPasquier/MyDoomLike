// ============================================================
// POOL — Generic object pool for particles/projectiles
// ============================================================
class Pool {
    constructor(factory, initialSize = 50) {
        this.factory = factory;
        this.pool = [];
        this.active = [];
        for (let i = 0; i < initialSize; i++) {
            this.pool.push(this.factory());
        }
    }

    get() {
        let obj = this.pool.pop();
        if (!obj) {
            obj = this.factory();
        }
        this.active.push(obj);
        return obj;
    }

    release(obj) {
        const idx = this.active.indexOf(obj);
        if (idx !== -1) {
            this.active.splice(idx, 1);
        }
        this.pool.push(obj);
    }

    releaseAll() {
        while (this.active.length > 0) {
            this.pool.push(this.active.pop());
        }
    }

    getActive() {
        return this.active;
    }

    get activeCount() {
        return this.active.length;
    }
}
