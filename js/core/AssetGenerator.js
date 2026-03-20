// ============================================================
// ASSET GENERATOR — Procedural textures via Canvas2D → Three.js
// DOOM-style gritty, gory, trashy sprites
// ============================================================
class AssetGenerator {
    constructor() {
        this.textures = {};
        this.materials = {};
        this._images = {};

        // Sprite sheet configs with PRECISE pixel crop rectangles per frame
        // Each rect is [srcX, srcY, srcW, srcH] in the source image
        // idle = front-facing, attack = attack pose, pain = tinted attack, death = death frame
        this._spriteConfig = {
            cultist: {  // demonario 486x332: row0=5 rotations, row1=3 attack, row2=4 death
                hasCyan: false,
                idle:   [4, 4, 88, 104],       // row0 front-facing
                attack: [4, 115, 88, 104],      // row1 attack pose (fireball)
                pain:   [100, 115, 88, 104],    // row1 frame1 alt attack
                death:  [200, 222, 110, 100],   // row2 frame2 crumpled
            },
            guard: {    // smorficus 344x270: row0=4 rotations, row1=3 attack
                hasCyan: false,
                idle:   [4, 4, 78, 126],        // row0 front
                attack: [4, 138, 78, 126],      // row1 attack (gun raised)
                pain:   [90, 138, 78, 126],     // row1 alt attack
                death:  [174, 4, 78, 126],      // row0 back view as "fallen"
            },
            elite: {    // eviloogie 270x191: row0=4 rotations, row1=4 attack
                hasCyan: false,
                idle:   [4, 2, 60, 90],         // row0 front
                attack: [4, 98, 60, 90],        // row1 attack (fireball)
                pain:   [72, 98, 60, 90],       // row1 frame1
                death:  [140, 98, 60, 90],      // row1 frame2 (hit pose)
            },
            boss: {     // hindring 550x740: 5 cols x 8 rows, cyan bg
                hasCyan: true,
                idle:   [2, 2, 106, 88],        // row0 front
                attack: [2, 95, 106, 88],       // row1 attack
                pain:   [112, 95, 106, 88],     // row1 alt
                death:  [2, 650, 106, 85],      // last row death
            },
        };
    }

    init() {
        this._generateWallTextures();
        this._generateFloorTexture();
        this._generateCeilingTexture();
        this._generateDoorTexture();
        this._generateSkyTexture();
    }

    // Load enemy sprite sheets + hand sprites
    async preloadImages() {
        const paths = {
            cultist: 'assets/sprites/enemy_cultist.png',
            guard: 'assets/sprites/enemy_guard.png',
            elite: 'assets/sprites/enemy_elite.png',
            boss: 'assets/sprites/enemy_mutant.png',
            gun_idle: 'assets/sprites/gun_idle.png',
            gun_fire: 'assets/sprites/gun_fire.png',
            fist_idle: 'assets/sprites/fist_idle.png',
            fist_punch: 'assets/sprites/fist_punch.png',
            fist_alt: 'assets/sprites/fist_alt.png',
        };

        const promises = Object.entries(paths).map(([key, path]) =>
            new Promise(resolve => {
                const img = new Image();
                img.onload = () => { this._images[key] = img; resolve(); };
                img.onerror = () => { console.warn('Asset load failed:', path); resolve(); };
                img.src = path;
            })
        );
        await Promise.all(promises);
        console.log('Sprites loaded:', Object.keys(this._images).length, '/', Object.keys(paths).length);
    }

    // Extract a precise rectangle from a sprite sheet with exact pixel coords
    // rect = [srcX, srcY, srcW, srcH]
    _extractFrame(img, rect, targetW, targetH, hasCyan) {
        const [sx, sy, sw, sh] = rect;
        const c = this._createCanvas(targetW, targetH);
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

        if (hasCyan) {
            const imageData = ctx.getImageData(0, 0, targetW, targetH);
            const d = imageData.data;
            for (let i = 0; i < d.length; i += 4) {
                // Remove cyan background (#00BFFF to #00FFFF range)
                if (d[i] < 40 && d[i+1] > 170 && d[i+2] > 210) {
                    d[i+3] = 0;
                }
            }
            ctx.putImageData(imageData, 0, 0);
        }
        return c;
    }

    _createCanvas(w, h) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        return c;
    }

    _canvasToTexture(canvas) {
        const tex = new THREE.CanvasTexture(canvas);
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    // --- Pixel helpers ---
    _px(ctx, x, y, w, h, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x|0, y|0, w|0, h|0);
    }

    _noise(ctx, x, y, w, h, n, alpha) {
        for (let i = 0; i < n; i++) {
            const b = Math.random() > 0.6 ? 255 : 0;
            ctx.fillStyle = `rgba(${b},${b},${b},${alpha || Math.random()*0.1})`;
            ctx.fillRect((x + Math.random()*w)|0, (y + Math.random()*h)|0, 1, 1);
        }
    }

    _bloodSplatter(ctx, bx, by, size) {
        const colors = ['#8B0000','#6B0000','#AA0000','#550000','#770000'];
        for (let i = 0; i < size * 3; i++) {
            ctx.fillStyle = colors[(Math.random()*colors.length)|0];
            const r = Math.random() * size;
            const a = Math.random() * Math.PI * 2;
            const px = bx + Math.cos(a) * r;
            const py = by + Math.sin(a) * r;
            const s = 1 + Math.random() * 2;
            ctx.fillRect(px|0, py|0, s|0, s|0);
        }
        // Central blob
        ctx.fillStyle = '#8B0000';
        ctx.beginPath();
        ctx.arc(bx, by, size*0.4, 0, Math.PI*2);
        ctx.fill();
    }

    _bloodDrip(ctx, x, y, len) {
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(x, y, 2, len);
        ctx.fillStyle = '#6B0000';
        ctx.fillRect(x, y + len - 2, 3, 3);
        ctx.fillStyle = '#AA0000';
        ctx.fillRect(x, y, 2, 2);
    }

    _bevel(ctx, x, y, w, h, light, dark) {
        ctx.fillStyle = light || 'rgba(255,255,255,0.08)';
        ctx.fillRect(x, y, w, 1);
        ctx.fillRect(x, y, 1, h);
        ctx.fillStyle = dark || 'rgba(0,0,0,0.18)';
        ctx.fillRect(x, y + h - 1, w, 1);
        ctx.fillRect(x + w - 1, y, 1, h);
    }

    // =========================================================
    // WALL TEXTURES — Gritty, bloody, industrial
    // =========================================================
    _generateWallTextures() {
        const S = 128;
        const types = [
            { key: 'wall1', label: 'Stone' },
            { key: 'wall2', label: 'Wood' },
            { key: 'wall3', label: 'Rock' },
            { key: 'wall4', label: 'DarkWood' },
            { key: 'wall5', label: 'Ritual' },
        ];

        types.forEach(t => {
            const c = this._createCanvas(S, S);
            const ctx = c.getContext('2d');
            this['_wall_' + t.label](ctx, S);
            this.textures[t.key] = this._canvasToTexture(c);
            this.materials[t.key] = new THREE.MeshLambertMaterial({ map: this.textures[t.key], side: THREE.DoubleSide });
        });
    }

    _wall_Stone(ctx, S) {
        // DOOM BROWNSTONE — bricks with blood stains and grime
        ctx.fillStyle = '#5C4A3A';
        ctx.fillRect(0, 0, S, S);

        const bH = 16, bW = 32;
        for (let row = 0; row < S / bH; row++) {
            const off = (row % 2) * (bW / 2);
            for (let col = -1; col < S / bW + 1; col++) {
                const bx = col * bW + off + 1;
                const by = row * bH + 1;
                const v = Math.random() * 24 - 12;
                ctx.fillStyle = `rgb(${92+v|0},${74+v|0},${58+v|0})`;
                ctx.fillRect(bx, by, bW - 2, bH - 2);
                this._bevel(ctx, bx, by, bW - 2, bH - 2);
            }
        }
        // Mortar lines
        ctx.fillStyle = '#3A2E22';
        for (let row = 0; row <= S / bH; row++) {
            ctx.fillRect(0, row * bH, S, 1);
        }
        for (let row = 0; row < S / bH; row++) {
            const off = (row % 2) * (bW / 2);
            for (let col = -1; col < S / bW + 2; col++) {
                ctx.fillRect(col * bW + off, row * bH, 1, bH);
            }
        }

        // Cracks
        ctx.strokeStyle = 'rgba(0,0,0,0.35)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            let cx = Math.random()*S, cy = Math.random()*S;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            for (let j = 0; j < 4; j++) {
                cx += (Math.random()-0.5)*14;
                cy += Math.random()*10;
                ctx.lineTo(cx, cy);
            }
            ctx.stroke();
        }

        // Blood stains on wall
        this._bloodSplatter(ctx, 30 + Math.random()*70, 20 + Math.random()*40, 10);
        this._bloodDrip(ctx, 25 + Math.random()*80, 30 + Math.random()*20, 30 + Math.random()*40);
        this._bloodDrip(ctx, 60 + Math.random()*40, 10, 20 + Math.random()*30);

        // Grime at bottom
        ctx.fillStyle = 'rgba(20,15,10,0.3)';
        ctx.fillRect(0, S - 20, S, 20);

        this._noise(ctx, 0, 0, S, S, 500, 0.08);
    }

    _wall_Wood(ctx, S) {
        // DOOM WOOD — rotten planks with nails and blood
        ctx.fillStyle = '#5A4428';
        ctx.fillRect(0, 0, S, S);

        const plankW = 22;
        for (let col = 0; col < S; col += plankW) {
            const v = Math.random() * 18 - 9;
            ctx.fillStyle = `rgb(${90+v|0},${68+v|0},${40+v|0})`;
            ctx.fillRect(col, 0, plankW - 2, S);

            // Wood grain
            for (let g = 0; g < 10; g++) {
                const gx = col + 2 + Math.random() * (plankW - 6);
                ctx.strokeStyle = `rgba(${60+v|0},${44+v|0},${24+v|0},0.4)`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(gx, 0);
                let gy = 0;
                while (gy < S) {
                    gy += 4 + Math.random() * 6;
                    ctx.lineTo(gx + (Math.random()-0.5)*3, gy);
                }
                ctx.stroke();
            }

            // Gap shadow
            ctx.fillStyle = '#2A1A08';
            ctx.fillRect(col + plankW - 2, 0, 2, S);

            // Rusty nails
            for (let ny = 0; ny < S; ny += 32) {
                const nx = col + plankW/2 - 1;
                ctx.fillStyle = '#8B6914';
                ctx.fillRect(nx, ny + 6, 3, 3);
                ctx.fillStyle = '#6B4914';
                ctx.fillRect(nx + 1, ny + 7, 1, 1);
                // Rust stain under nail
                ctx.fillStyle = 'rgba(120,60,10,0.2)';
                ctx.fillRect(nx, ny + 9, 2, 6);
            }
        }

        // Random blood smear
        ctx.fillStyle = 'rgba(100,0,0,0.25)';
        ctx.beginPath();
        const smX = Math.random()*S;
        ctx.moveTo(smX, Math.random()*30);
        ctx.quadraticCurveTo(smX + 20, S*0.4, smX - 10, S*0.7);
        ctx.lineWidth = 8;
        ctx.strokeStyle = 'rgba(100,0,0,0.2)';
        ctx.stroke();

        // Handprint maybe
        if (Math.random() > 0.5) {
            ctx.fillStyle = 'rgba(120,0,0,0.25)';
            ctx.fillRect(20, 40, 18, 22);
            for (let f = 0; f < 4; f++) {
                ctx.fillRect(21 + f*4, 32, 3, 10);
            }
            ctx.fillRect(15, 44, 8, 4);
        }

        this._noise(ctx, 0, 0, S, S, 400, 0.07);
    }

    _wall_Rock(ctx, S) {
        // DOOM GRAY TECHBASE / rough concrete with pipes
        ctx.fillStyle = '#606060';
        ctx.fillRect(0, 0, S, S);

        // Concrete texture
        for (let py = 0; py < S; py += 2) {
            for (let px = 0; px < S; px += 2) {
                const v = Math.random() * 30 - 15;
                ctx.fillStyle = `rgb(${96+v|0},${96+v|0},${96+v|0})`;
                ctx.fillRect(px, py, 2, 2);
            }
        }

        // Metal panel border
        ctx.fillStyle = '#4A4A4A';
        ctx.fillRect(0, 0, S, 4);
        ctx.fillRect(0, S-4, S, 4);
        ctx.fillRect(0, 0, 4, S);
        ctx.fillRect(S-4, 0, 4, S);
        this._bevel(ctx, 0, 0, S, S, 'rgba(180,180,180,0.15)', 'rgba(0,0,0,0.25)');
        this._bevel(ctx, 4, 4, S-8, S-8, 'rgba(0,0,0,0.2)', 'rgba(180,180,180,0.1)');

        // Rivets
        ctx.fillStyle = '#777777';
        const rivetPos = [8, S-10];
        for (const rx of rivetPos) {
            for (const ry of rivetPos) {
                ctx.beginPath();
                ctx.arc(rx, ry, 2, 0, Math.PI*2);
                ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,0.2)';
                ctx.fillRect(rx-1, ry-1, 1, 1);
                ctx.fillStyle = '#777777';
            }
        }

        // Warning stripe at bottom
        for (let x = 0; x < S; x += 16) {
            ctx.fillStyle = (x/16) % 2 === 0 ? '#BBAA00' : '#222222';
            ctx.fillRect(x, S - 16, 16, 12);
        }

        // Scratches
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random()*S, Math.random()*S);
            ctx.lineTo(Math.random()*S, Math.random()*S);
            ctx.stroke();
        }

        // Blood smear
        this._bloodDrip(ctx, 40 + Math.random()*50, 8, 40 + Math.random()*60);
        this._bloodSplatter(ctx, Math.random()*S, Math.random()*80, 6);

        this._noise(ctx, 0, 0, S, S, 400, 0.06);
    }

    _wall_DarkWood(ctx, S) {
        // DOOM SKINWALL — flesh/leather panels with metal frame
        ctx.fillStyle = '#4A2A1A';
        ctx.fillRect(0, 0, S, S);

        // Metal frame
        ctx.fillStyle = '#555555';
        ctx.fillRect(0, 0, S, 6);
        ctx.fillRect(0, S-6, S, 6);
        ctx.fillRect(0, 0, 6, S);
        ctx.fillRect(S-6, 0, 6, S);
        ctx.fillRect(S/2-3, 0, 6, S);
        ctx.fillRect(0, S/2-3, S, 6);
        this._bevel(ctx, 0, 0, S, 6, 'rgba(200,200,200,0.15)', 'rgba(0,0,0,0.3)');
        this._bevel(ctx, 0, S-6, S, 6);

        // Flesh panels
        const panels = [[8,8,S/2-11,S/2-11],[S/2+3,8,S/2-11,S/2-11],[8,S/2+3,S/2-11,S/2-11],[S/2+3,S/2+3,S/2-11,S/2-11]];
        for (const [px, py, pw, ph] of panels) {
            // Skin texture
            for (let y = py; y < py + ph; y += 2) {
                for (let x = px; x < px + pw; x += 2) {
                    const v = Math.random() * 20 - 10;
                    ctx.fillStyle = `rgb(${100+v|0},${55+v|0},${40+v|0})`;
                    ctx.fillRect(x, y, 2, 2);
                }
            }
            // Veiny lines
            ctx.strokeStyle = 'rgba(120,30,30,0.3)';
            ctx.lineWidth = 1;
            for (let i = 0; i < 4; i++) {
                let vx = px + Math.random()*pw, vy = py + Math.random()*ph;
                ctx.beginPath();
                ctx.moveTo(vx, vy);
                for (let j = 0; j < 3; j++) {
                    vx += (Math.random()-0.5)*15;
                    vy += (Math.random()-0.5)*15;
                    ctx.lineTo(vx, vy);
                }
                ctx.stroke();
            }
            this._bevel(ctx, px, py, pw, ph, 'rgba(150,80,60,0.15)', 'rgba(30,10,5,0.3)');
        }

        // Blood seeping from seams
        this._bloodDrip(ctx, S/2, 10, 40);
        this._bloodDrip(ctx, S/2 + 2, S/2 + 6, 30);

        this._noise(ctx, 0, 0, S, S, 300, 0.06);
    }

    _wall_Ritual(ctx, S) {
        // DOOM HELLWALL — infernal stone with gore and satanic symbols
        // Base: deep red stone
        for (let py = 0; py < S; py += 2) {
            for (let px = 0; px < S; px += 2) {
                const v = Math.random() * 20 - 10;
                ctx.fillStyle = `rgb(${60+v|0},${12+v/2|0},${12+v/2|0})`;
                ctx.fillRect(px, py, 2, 2);
            }
        }

        // Large brick pattern
        const bH = 16, bW = 32;
        ctx.strokeStyle = 'rgba(30,0,0,0.5)';
        ctx.lineWidth = 1;
        for (let row = 0; row <= S/bH; row++) {
            ctx.beginPath();ctx.moveTo(0, row*bH);ctx.lineTo(S, row*bH);ctx.stroke();
        }
        for (let row = 0; row < S/bH; row++) {
            const off = (row%2)*(bW/2);
            for (let col = -1; col < S/bW+2; col++) {
                ctx.beginPath();ctx.moveTo(col*bW+off, row*bH);ctx.lineTo(col*bW+off,(row+1)*bH);ctx.stroke();
            }
        }

        // Pentagram
        const cx = S/2, cy = S/2;
        ctx.strokeStyle = '#CC0000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 30, 0, Math.PI*2);
        ctx.stroke();
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = -Math.PI/2 + (i * 4 * Math.PI)/5;
            const x = cx + Math.cos(angle)*28;
            const y = cy + Math.sin(angle)*28;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();

        // Pentagram glow
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 35);
        glow.addColorStop(0, 'rgba(255,0,0,0.2)');
        glow.addColorStop(1, 'rgba(255,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, S, S);

        // Impaled skull
        ctx.fillStyle = '#CCBB99';
        ctx.beginPath();
        ctx.arc(cx, cy - 2, 10, 0, Math.PI*2);
        ctx.fill();
        // Eye sockets
        ctx.fillStyle = '#220000';
        ctx.beginPath();ctx.arc(cx-4, cy-4, 3, 0, Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(cx+4, cy-4, 3, 0, Math.PI*2);ctx.fill();
        // Nose hole
        ctx.fillStyle = '#331111';
        ctx.beginPath();ctx.arc(cx, cy+1, 2, 0, Math.PI*2);ctx.fill();
        // Jaw
        ctx.fillStyle = '#BBAA88';
        ctx.fillRect(cx-7, cy+5, 14, 5);
        // Teeth
        ctx.fillStyle = '#DDDDCC';
        for (let t = 0; t < 6; t++) {
            ctx.fillRect(cx - 6 + t*2, cy+5, 1, 3);
        }
        // Skull glow
        ctx.fillStyle = 'rgba(200,0,0,0.15)';
        ctx.beginPath();ctx.arc(cx-4, cy-4, 2, 0, Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(cx+4, cy-4, 2, 0, Math.PI*2);ctx.fill();

        // Blood dripping from everywhere
        for (let i = 0; i < 6; i++) {
            this._bloodDrip(ctx, Math.random()*S, Math.random()*20, 20 + Math.random()*60);
        }
        this._bloodSplatter(ctx, Math.random()*S, S*0.7 + Math.random()*30, 12);

        // Runes in corners
        ctx.fillStyle = 'rgba(200,0,0,0.4)';
        ctx.font = 'bold 10px serif';
        ctx.fillText('\u2625', 6, 14); // Ankh-like
        ctx.fillText('\u2628', S-14, 14);
        ctx.fillText('\u2626', 6, S-6);
        ctx.fillText('\u2627', S-14, S-6);

        this._noise(ctx, 0, 0, S, S, 400, 0.07);
    }

    _generateFloorTexture() {
        const S = 128;
        const c = this._createCanvas(S, S);
        const ctx = c.getContext('2d');

        // DOOM floor — dirty stone tiles with blood stains
        ctx.fillStyle = '#3A3028';
        ctx.fillRect(0, 0, S, S);

        const tileS = 32;
        for (let ty = 0; ty < S; ty += tileS) {
            for (let tx = 0; tx < S; tx += tileS) {
                const v = Math.random()*18 - 9;
                ctx.fillStyle = `rgb(${58+v|0},${48+v|0},${40+v|0})`;
                ctx.fillRect(tx+1, ty+1, tileS-2, tileS-2);
                this._bevel(ctx, tx+1, ty+1, tileS-2, tileS-2);
            }
        }
        // Mortar
        ctx.fillStyle = '#2A1E14';
        for (let x = 0; x < S; x += tileS) ctx.fillRect(x, 0, 1, S);
        for (let y = 0; y < S; y += tileS) ctx.fillRect(0, y, S, 1);

        // Cracks
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random()*S, Math.random()*S);
            ctx.lineTo(Math.random()*S, Math.random()*S);
            ctx.stroke();
        }

        // Blood pool
        ctx.fillStyle = 'rgba(100,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(80 + Math.random()*20, 80 + Math.random()*20, 15 + Math.random()*10, 10, Math.random(), 0, Math.PI*2);
        ctx.fill();

        // Dirt/grime patches
        for (let i = 0; i < 5; i++) {
            ctx.fillStyle = `rgba(20,15,8,${0.1 + Math.random()*0.15})`;
            ctx.beginPath();
            ctx.ellipse(Math.random()*S, Math.random()*S, 4+Math.random()*8, 3+Math.random()*5, Math.random()*Math.PI, 0, Math.PI*2);
            ctx.fill();
        }

        this._noise(ctx, 0, 0, S, S, 500, 0.06);
        this.textures.floor = this._canvasToTexture(c);
        this.materials.floor = new THREE.MeshLambertMaterial({ map: this.textures.floor, side: THREE.DoubleSide });
    }

    _generateCeilingTexture() {
        const S = 128;
        const c = this._createCanvas(S, S);
        const ctx = c.getContext('2d');

        // DOOM ceiling — industrial panels with grime
        ctx.fillStyle = '#383030';
        ctx.fillRect(0, 0, S, S);

        // Metal support beams
        ctx.fillStyle = '#4A4040';
        ctx.fillRect(0, S/2-6, S, 12);
        ctx.fillRect(S/2-6, 0, 12, S);
        this._bevel(ctx, 0, S/2-6, S, 12, 'rgba(150,140,130,0.1)', 'rgba(0,0,0,0.2)');
        this._bevel(ctx, S/2-6, 0, 12, S, 'rgba(150,140,130,0.1)', 'rgba(0,0,0,0.2)');

        // Panels
        const quads = [[2,2,S/2-8,S/2-8],[S/2+6,2,S/2-8,S/2-8],[2,S/2+6,S/2-8,S/2-8],[S/2+6,S/2+6,S/2-8,S/2-8]];
        for (const [px,py,pw,ph] of quads) {
            const v = Math.random()*8-4;
            ctx.fillStyle = `rgb(${50+v|0},${42+v|0},${42+v|0})`;
            ctx.fillRect(px, py, pw, ph);
            this._bevel(ctx, px, py, pw, ph);
        }

        // Stains dripping down
        ctx.fillStyle = 'rgba(40,20,0,0.2)';
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(Math.random()*S, 0, 2+Math.random()*3, Math.random()*S);
        }

        // Cobwebs
        ctx.strokeStyle = 'rgba(200,200,200,0.06)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.random()*35, Math.random()*35);
            ctx.stroke();
        }
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(S, S);
            ctx.lineTo(S - Math.random()*30, S - Math.random()*30);
            ctx.stroke();
        }

        this._noise(ctx, 0, 0, S, S, 300, 0.06);
        this.textures.ceiling = this._canvasToTexture(c);
        this.materials.ceiling = new THREE.MeshLambertMaterial({ map: this.textures.ceiling, side: THREE.DoubleSide });
    }

    _generateDoorTexture() {
        const S = 128;
        const c = this._createCanvas(S, S);
        const ctx = c.getContext('2d');

        // DOOM DOOR — heavy metal door
        ctx.fillStyle = '#505050';
        ctx.fillRect(0, 0, S, S);

        // Metal texture
        for (let py = 0; py < S; py += 2) {
            for (let px = 0; px < S; px += 2) {
                const v = Math.random()*16-8;
                ctx.fillStyle = `rgb(${80+v|0},${80+v|0},${80+v|0})`;
                ctx.fillRect(px, py, 2, 2);
            }
        }

        // Frame
        ctx.fillStyle = '#3A3A3A';
        ctx.fillRect(0,0,S,8);
        ctx.fillRect(0,S-8,S,8);
        ctx.fillRect(0,0,8,S);
        ctx.fillRect(S-8,0,8,S);
        this._bevel(ctx, 0,0,S,S, 'rgba(200,200,200,0.12)', 'rgba(0,0,0,0.3)');

        // Horizontal ribs
        for (let y = 20; y < S; y += 24) {
            ctx.fillStyle = '#5A5A5A';
            ctx.fillRect(10, y, S-20, 4);
            this._bevel(ctx, 10, y, S-20, 4);
        }

        // Central warning symbol
        ctx.fillStyle = '#BBAA00';
        ctx.beginPath();
        const tx = S/2, ty = S/2;
        ctx.moveTo(tx, ty-18);
        ctx.lineTo(tx+16, ty+12);
        ctx.lineTo(tx-16, ty+12);
        ctx.closePath();
        ctx.fill();
        // Inner triangle
        ctx.fillStyle = '#222222';
        ctx.beginPath();
        ctx.moveTo(tx, ty-12);
        ctx.lineTo(tx+10, ty+8);
        ctx.lineTo(tx-10, ty+8);
        ctx.closePath();
        ctx.fill();
        // Skull inside
        ctx.fillStyle = '#BBAA00';
        ctx.beginPath();
        ctx.arc(tx, ty-2, 5, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#222222';
        ctx.fillRect(tx-3, ty-4, 2, 2);
        ctx.fillRect(tx+1, ty-4, 2, 2);
        ctx.fillRect(tx-2, ty+1, 4, 2);

        // Bolts
        ctx.fillStyle = '#777777';
        const boltPos = [[14,14],[S-14,14],[14,S-14],[S-14,S-14],[S/2,10],[S/2,S-10]];
        for (const [bx,by] of boltPos) {
            ctx.beginPath();
            ctx.arc(bx, by, 3, 0, Math.PI*2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.15)';
            ctx.fillRect(bx-1, by-1, 1, 1);
            ctx.fillStyle = '#777777';
        }

        // Handle
        ctx.fillStyle = '#888888';
        ctx.fillRect(S-22, S/2-8, 10, 16);
        this._bevel(ctx, S-22, S/2-8, 10, 16, 'rgba(200,200,200,0.2)', 'rgba(0,0,0,0.3)');

        // Blood hand smear
        ctx.fillStyle = 'rgba(120,0,0,0.3)';
        ctx.fillRect(14, 50, 20, 28);
        for (let f = 0; f < 4; f++) {
            ctx.fillRect(16 + f*4, 42, 3, 10);
        }
        this._bloodDrip(ctx, 20, 78, 25);

        this._noise(ctx, 0, 0, S, S, 200, 0.05);
        this.textures.door = this._canvasToTexture(c);
        this.materials.door = new THREE.MeshLambertMaterial({ map: this.textures.door, side: THREE.DoubleSide });
    }

    _generateSkyTexture() {
        const c = this._createCanvas(128, 128);
        const ctx = c.getContext('2d');
        // DOOM hell sky — red/black gradient
        const grad = ctx.createLinearGradient(0, 0, 0, 128);
        grad.addColorStop(0, '#1a0000');
        grad.addColorStop(0.3, '#2a0808');
        grad.addColorStop(0.6, '#1a0505');
        grad.addColorStop(1, '#0a0000');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);

        // Hellish clouds
        for (let i = 0; i < 12; i++) {
            const cx = Math.random()*128, cy = Math.random()*60;
            ctx.fillStyle = `rgba(${100+Math.random()*80|0},${Math.random()*20|0},0,${0.05+Math.random()*0.1})`;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 10+Math.random()*20, 4+Math.random()*6, 0, 0, Math.PI*2);
            ctx.fill();
        }

        // Distant fire glow on horizon
        ctx.fillStyle = 'rgba(150,40,0,0.1)';
        ctx.fillRect(0, 90, 128, 38);

        this.textures.sky = this._canvasToTexture(c);
    }

    // =================================================================
    // ENEMY SPRITES — 128x128 DOOM-style pixel art, gory & menacing
    // =================================================================
    // Attack/alt pose frame (used when enemy fires)
    generateEnemyWalkSprite(type) {
        const cfg = this._spriteConfig[type];
        const img = this._images[type];
        if (img && cfg && cfg.attack) {
            return this._extractFrame(img, cfg.attack, 128, 128, cfg.hasCyan);
        }
        // Fallback: return normal idle
        return this.generateEnemySprite(type);
    }

    generateEnemySprite(type) {
        // Use loaded sprite sheet if available
        const cfg = this._spriteConfig[type];
        const img = this._images[type];
        if (img && cfg) {
            return this._extractFrame(img, cfg.idle, 128, 128, cfg.hasCyan);
        }

        // Fallback to procedural
        const data = ENEMIES_DATA[type];
        const w = 128, h = 128;
        const c = this._createCanvas(w, h);
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = false;

        if (type === 'cultist') this._sprite_Cultist(ctx, w, h);
        else if (type === 'guard') this._sprite_Guard(ctx, w, h);
        else if (type === 'elite') this._sprite_Elite(ctx, w, h);
        else if (type === 'boss') this._sprite_Boss(ctx, w, h);

        return c;
    }

    _sprite_Cultist(ctx, w, h) {
        const cx = w/2;
        // DOOM IMP equivalent — hunched mutant in torn robe, claws, fangs

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(cx, h-4, 20, 5, 0, 0, Math.PI*2);
        ctx.fill();

        // Tattered robe body — asymmetric, torn
        ctx.fillStyle = '#1A0818';
        // Main body
        ctx.beginPath();
        ctx.moveTo(cx-10, 38);
        ctx.lineTo(cx-24, h-8);
        ctx.lineTo(cx+22, h-8);
        ctx.lineTo(cx+10, 38);
        ctx.closePath();
        ctx.fill();
        // Bottom tears
        ctx.fillStyle = '#1A0818';
        for (let i = 0; i < 5; i++) {
            const tx = cx - 22 + i*10;
            ctx.beginPath();
            ctx.moveTo(tx, h-8);
            ctx.lineTo(tx+3, h+2);
            ctx.lineTo(tx+7, h-8);
            ctx.fill();
        }

        // Exposed skin/flesh underneath robe tears
        ctx.fillStyle = '#8B5A3A';
        ctx.fillRect(cx-6, 70, 4, 20);
        ctx.fillRect(cx+4, 75, 4, 18);

        // Hunched shoulders
        ctx.fillStyle = '#1A0818';
        ctx.fillRect(cx-18, 36, 36, 10);

        // Hood (pointed, menacing)
        ctx.fillStyle = '#120610';
        ctx.beginPath();
        ctx.moveTo(cx, 8);
        ctx.lineTo(cx-16, 30);
        ctx.lineTo(cx+16, 30);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(cx-16, 26, 32, 14);

        // Face — partially visible, grotesque
        ctx.fillStyle = '#6B4A2A';
        ctx.beginPath();
        ctx.ellipse(cx, 32, 10, 8, 0, 0, Math.PI*2);
        ctx.fill();

        // Glowing eyes (different sizes — one bigger, mutant look)
        ctx.fillStyle = '#FF0000';
        ctx.shadowColor = '#FF0000';
        ctx.shadowBlur = 8;
        ctx.fillRect(cx-7, 28, 5, 4);
        ctx.fillRect(cx+3, 29, 4, 3);
        // Bright pupils
        ctx.fillStyle = '#FFFF00';
        ctx.fillRect(cx-6, 29, 2, 2);
        ctx.fillRect(cx+4, 30, 2, 1);
        ctx.shadowBlur = 0;

        // Snarling mouth with fangs
        ctx.fillStyle = '#2A0000';
        ctx.fillRect(cx-6, 34, 12, 4);
        // Fangs
        ctx.fillStyle = '#DDDDAA';
        ctx.fillRect(cx-5, 34, 2, 4);
        ctx.fillRect(cx-1, 34, 1, 3);
        ctx.fillRect(cx+2, 34, 1, 3);
        ctx.fillRect(cx+4, 34, 2, 4);
        // Blood drool
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(cx-4, 38, 1, 4);
        ctx.fillRect(cx+3, 37, 1, 5);

        // Right arm — clawed, extended
        ctx.fillStyle = '#6B4A2A';
        ctx.beginPath();
        ctx.moveTo(cx+10, 40);
        ctx.lineTo(cx+30, 50);
        ctx.lineTo(cx+34, 48);
        ctx.lineTo(cx+32, 42);
        ctx.lineTo(cx+14, 36);
        ctx.closePath();
        ctx.fill();
        // Claws
        ctx.fillStyle = '#AA8844';
        ctx.beginPath(); ctx.moveTo(cx+34, 48); ctx.lineTo(cx+40, 44); ctx.lineTo(cx+36, 46); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx+34, 50); ctx.lineTo(cx+42, 48); ctx.lineTo(cx+36, 49); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx+32, 52); ctx.lineTo(cx+40, 52); ctx.lineTo(cx+35, 51); ctx.fill();
        // Blood on claws
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(cx+36, 44, 3, 2);
        ctx.fillRect(cx+38, 48, 3, 2);

        // Left arm (holding severed thing)
        ctx.fillStyle = '#6B4A2A';
        ctx.beginPath();
        ctx.moveTo(cx-10, 40);
        ctx.lineTo(cx-26, 56);
        ctx.lineTo(cx-22, 60);
        ctx.lineTo(cx-8, 46);
        ctx.closePath();
        ctx.fill();
        // Claws
        ctx.fillStyle = '#AA8844';
        ctx.fillRect(cx-28, 56, 3, 6);
        ctx.fillRect(cx-26, 58, 3, 6);

        // Gore details — exposed ribs through torn robe
        ctx.fillStyle = 'rgba(150,60,30,0.3)';
        ctx.fillRect(cx-6, 50, 12, 3);
        ctx.strokeStyle = 'rgba(200,180,150,0.2)';
        ctx.lineWidth = 1;
        for (let r = 0; r < 3; r++) {
            ctx.beginPath();
            ctx.moveTo(cx-5, 50+r*3);
            ctx.lineTo(cx+5, 51+r*3);
            ctx.stroke();
        }
    }

    _sprite_Guard(ctx, w, h) {
        const cx = w/2;
        // DOOM ZOMBIEMAN — undead soldier, rotting, gun raised, bloody

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(cx, h-4, 18, 5, 0, 0, Math.PI*2);
        ctx.fill();

        // Combat boots
        ctx.fillStyle = '#2A2A1A';
        ctx.fillRect(cx-14, h-12, 10, 10);
        ctx.fillRect(cx+4, h-12, 10, 10);

        // Legs — torn military pants
        ctx.fillStyle = '#3A3A2A';
        ctx.fillRect(cx-12, 72, 10, h-84);
        ctx.fillRect(cx+2, 72, 10, h-84);
        // Tears/holes showing flesh
        ctx.fillStyle = '#8B6050';
        ctx.fillRect(cx-10, 82, 4, 5);
        ctx.fillRect(cx+5, 90, 5, 4);

        // Torso — military vest, damaged
        ctx.fillStyle = '#3A3828';
        ctx.fillRect(cx-18, 36, 36, 38);
        // Vest
        ctx.fillStyle = '#4A4830';
        ctx.fillRect(cx-16, 38, 32, 30);
        // Bullet holes
        ctx.fillStyle = '#1A1A10';
        ctx.beginPath();ctx.arc(cx-8, 48, 2, 0, Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(cx+6, 52, 1.5, 0, Math.PI*2);ctx.fill();
        // Blood around wounds
        ctx.fillStyle = '#6B0000';
        ctx.fillRect(cx-10, 47, 2, 5);
        ctx.fillRect(cx+5, 51, 2, 4);

        // Belt with ammo
        ctx.fillStyle = '#4A4020';
        ctx.fillRect(cx-16, 68, 32, 4);
        // Ammo pouches
        ctx.fillStyle = '#3A3018';
        ctx.fillRect(cx-14, 66, 6, 6);
        ctx.fillRect(cx+8, 66, 6, 6);

        // Left arm (hanging, damaged)
        ctx.fillStyle = '#3A3828';
        ctx.fillRect(cx-24, 38, 8, 28);
        // Exposed flesh on forearm
        ctx.fillStyle = '#8B5040';
        ctx.fillRect(cx-24, 56, 6, 8);
        // Blood drip
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(cx-22, 64, 2, 6);
        // Hand
        ctx.fillStyle = '#7A6A50';
        ctx.fillRect(cx-23, 66, 6, 5);

        // Right arm — holding rifle up
        ctx.fillStyle = '#3A3828';
        ctx.save();
        ctx.translate(cx+18, 38);
        ctx.rotate(-0.4);
        ctx.fillRect(0, 0, 8, 26);
        ctx.fillStyle = '#7A6A50';
        ctx.fillRect(1, 24, 6, 5);
        ctx.restore();

        // Rifle
        ctx.fillStyle = '#2A2A2A';
        ctx.save();
        ctx.translate(cx+30, 32);
        ctx.rotate(-0.4);
        ctx.fillRect(0, 0, 4, 30);
        ctx.fillStyle = '#5A4A2A';
        ctx.fillRect(-1, 18, 6, 12);
        // Barrel
        ctx.fillStyle = '#333333';
        ctx.fillRect(1, -10, 2, 12);
        ctx.restore();
        // Muzzle flash hint
        ctx.fillStyle = 'rgba(255,150,0,0.15)';
        ctx.beginPath();
        ctx.arc(cx+40, 20, 6, 0, Math.PI*2);
        ctx.fill();

        // Head — zombie-like, decomposing
        ctx.fillStyle = '#7A8A50';  // greenish dead skin
        ctx.fillRect(cx-10, 10, 20, 24);
        // Jaw slightly open
        ctx.fillRect(cx-8, 32, 16, 4);

        // Rotting patches
        ctx.fillStyle = '#5A6A30';
        ctx.fillRect(cx+4, 14, 5, 6);
        ctx.fillStyle = '#8A5040';
        ctx.fillRect(cx-8, 20, 4, 4);

        // Helmet (military, dented)
        ctx.fillStyle = '#4A4A3A';
        ctx.beginPath();
        ctx.arc(cx, 14, 12, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(cx-12, 12, 24, 4);
        // Helmet dent
        ctx.fillStyle = '#3A3A2A';
        ctx.beginPath();ctx.arc(cx+4, 10, 3, 0, Math.PI*2);ctx.fill();

        // Eyes — one normal, one hanging out (DOOM style)
        ctx.fillStyle = '#FFFF00';
        ctx.fillRect(cx-7, 20, 4, 4);
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(cx+3, 20, 4, 5);
        ctx.fillRect(cx+4, 24, 2, 3); // hanging eyeball
        // Pupils
        ctx.fillStyle = '#000000';
        ctx.fillRect(cx-6, 21, 2, 2);

        // Mouth — snarling, showing teeth and gums
        ctx.fillStyle = '#3A0000';
        ctx.fillRect(cx-6, 28, 12, 6);
        ctx.fillStyle = '#8B4040';
        ctx.fillRect(cx-5, 28, 10, 2); // gums
        ctx.fillStyle = '#DDDDAA';
        for (let t = 0; t < 5; t++) {
            ctx.fillRect(cx-4+t*2, 28, 1, 3+Math.random()*2);
        }
        // Blood from mouth
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(cx-2, 34, 1, 4);
        ctx.fillRect(cx+2, 33, 1, 5);
    }

    _sprite_Elite(ctx, w, h) {
        const cx = w/2;
        // DOOM BARON equivalent — tall demonic knight, muscular, horned

        // Hell glow aura
        const aura = ctx.createRadialGradient(cx, h*0.45, 5, cx, h*0.45, 55);
        aura.addColorStop(0, 'rgba(255,80,0,0.12)');
        aura.addColorStop(1, 'rgba(255,40,0,0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(cx, h-3, 24, 6, 0, 0, Math.PI*2);
        ctx.fill();

        // Hooves
        ctx.fillStyle = '#3A2A1A';
        ctx.fillRect(cx-16, h-10, 12, 8);
        ctx.fillRect(cx+4, h-10, 12, 8);
        // Hoof split
        ctx.fillStyle = '#1A0A00';
        ctx.fillRect(cx-10, h-10, 1, 8);
        ctx.fillRect(cx+10, h-10, 1, 8);

        // Muscular legs — brown/green demon skin
        ctx.fillStyle = '#6A5530';
        ctx.fillRect(cx-14, 70, 12, h-80);
        ctx.fillRect(cx+2, 70, 12, h-80);
        // Muscle definition
        ctx.fillStyle = 'rgba(90,75,40,0.4)';
        ctx.fillRect(cx-12, 74, 3, 16);
        ctx.fillRect(cx+8, 74, 3, 16);

        // Massive torso — bare demon chest
        ctx.fillStyle = '#7A6535';
        ctx.beginPath();
        ctx.moveTo(cx-22, 34);
        ctx.lineTo(cx-26, 72);
        ctx.lineTo(cx+26, 72);
        ctx.lineTo(cx+22, 34);
        ctx.closePath();
        ctx.fill();

        // Pectoral muscles
        ctx.fillStyle = '#8A7540';
        ctx.beginPath();ctx.ellipse(cx-8, 44, 10, 7, 0.1, 0, Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.ellipse(cx+8, 44, 10, 7, -0.1, 0, Math.PI*2);ctx.fill();
        // Abs
        ctx.fillStyle = 'rgba(60,50,25,0.3)';
        ctx.fillRect(cx-8, 54, 16, 2);
        ctx.fillRect(cx-7, 60, 14, 2);
        ctx.fillRect(cx, 50, 1, 18);

        // Shoulder spikes
        ctx.fillStyle = '#AA8844';
        // Left spike
        ctx.beginPath();ctx.moveTo(cx-22, 36);ctx.lineTo(cx-30, 22);ctx.lineTo(cx-26, 34);ctx.fill();
        ctx.beginPath();ctx.moveTo(cx-24, 38);ctx.lineTo(cx-34, 28);ctx.lineTo(cx-28, 38);ctx.fill();
        // Right spike
        ctx.beginPath();ctx.moveTo(cx+22, 36);ctx.lineTo(cx+30, 22);ctx.lineTo(cx+26, 34);ctx.fill();
        ctx.beginPath();ctx.moveTo(cx+24, 38);ctx.lineTo(cx+34, 28);ctx.lineTo(cx+28, 38);ctx.fill();

        // Arms — thick, muscular, clawed
        ctx.fillStyle = '#7A6535';
        // Left arm
        ctx.beginPath();
        ctx.moveTo(cx-22, 36);ctx.lineTo(cx-34, 56);ctx.lineTo(cx-30, 62);ctx.lineTo(cx-18, 44);
        ctx.closePath();ctx.fill();
        // Left hand with claws
        ctx.fillStyle = '#8A7540';
        ctx.fillRect(cx-34, 58, 8, 8);
        ctx.fillStyle = '#AA8844';
        ctx.fillRect(cx-36, 64, 2, 6);
        ctx.fillRect(cx-33, 64, 2, 7);
        ctx.fillRect(cx-30, 64, 2, 6);

        // Right arm (raised with green fireball)
        ctx.fillStyle = '#7A6535';
        ctx.beginPath();
        ctx.moveTo(cx+22, 36);ctx.lineTo(cx+32, 24);ctx.lineTo(cx+36, 28);ctx.lineTo(cx+24, 42);
        ctx.closePath();ctx.fill();
        ctx.fillStyle = '#8A7540';
        ctx.fillRect(cx+30, 20, 8, 8);

        // GREEN fireball in hand
        const fbx = cx+38, fby = 18;
        const fbGrad = ctx.createRadialGradient(fbx, fby, 0, fbx, fby, 14);
        fbGrad.addColorStop(0, 'rgba(100,255,50,0.8)');
        fbGrad.addColorStop(0.4, 'rgba(50,200,20,0.5)');
        fbGrad.addColorStop(1, 'rgba(0,100,0,0)');
        ctx.fillStyle = fbGrad;
        ctx.beginPath();ctx.arc(fbx, fby, 14, 0, Math.PI*2);ctx.fill();
        // Core
        ctx.fillStyle = '#AAFFAA';
        ctx.beginPath();ctx.arc(fbx, fby, 5, 0, Math.PI*2);ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();ctx.arc(fbx, fby, 2, 0, Math.PI*2);ctx.fill();

        // Head — demonic, horned
        ctx.fillStyle = '#7A6535';
        ctx.fillRect(cx-12, 8, 24, 26);
        // Brow ridge
        ctx.fillStyle = '#6A5525';
        ctx.fillRect(cx-13, 16, 26, 4);

        // Horns — large, curved
        ctx.fillStyle = '#AA8844';
        ctx.beginPath();ctx.moveTo(cx-10, 12);ctx.lineTo(cx-22, -4);ctx.lineTo(cx-16, 8);ctx.closePath();ctx.fill();
        ctx.beginPath();ctx.moveTo(cx+10, 12);ctx.lineTo(cx+22, -4);ctx.lineTo(cx+16, 8);ctx.closePath();ctx.fill();
        // Horn ridges
        ctx.strokeStyle = 'rgba(80,60,30,0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();ctx.moveTo(cx-12, 10);ctx.lineTo(cx-20, -2);ctx.stroke();
        ctx.beginPath();ctx.moveTo(cx+12, 10);ctx.lineTo(cx+20, -2);ctx.stroke();

        // Eyes — burning green (matching fireball)
        ctx.fillStyle = '#00FF00';
        ctx.shadowColor = '#00FF00';
        ctx.shadowBlur = 8;
        ctx.fillRect(cx-9, 19, 6, 4);
        ctx.fillRect(cx+3, 19, 6, 4);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx-7, 20, 2, 2);
        ctx.fillRect(cx+5, 20, 2, 2);
        ctx.shadowBlur = 0;

        // Snarling maw — wide, full of fangs
        ctx.fillStyle = '#3A0000';
        ctx.fillRect(cx-8, 26, 16, 6);
        ctx.fillStyle = '#660000'; // gums
        ctx.fillRect(cx-7, 26, 14, 2);
        // Big fangs
        ctx.fillStyle = '#EEEECC';
        ctx.beginPath();ctx.moveTo(cx-6, 26);ctx.lineTo(cx-5, 32);ctx.lineTo(cx-4, 26);ctx.fill();
        ctx.beginPath();ctx.moveTo(cx+4, 26);ctx.lineTo(cx+5, 32);ctx.lineTo(cx+6, 26);ctx.fill();
        // Smaller teeth
        for (let t = -3; t <= 3; t++) {
            ctx.fillRect(cx+t*2, 28, 1, 2);
        }
        // Drool/blood
        ctx.fillStyle = '#6B0000';
        ctx.fillRect(cx-5, 32, 1, 5);
        ctx.fillRect(cx+5, 31, 1, 6);
        ctx.fillRect(cx, 32, 1, 4);

        // Scars across body
        ctx.strokeStyle = 'rgba(120,40,30,0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();ctx.moveTo(cx-15, 42);ctx.lineTo(cx+10, 56);ctx.stroke();
        ctx.beginPath();ctx.moveTo(cx+12, 40);ctx.lineTo(cx-5, 52);ctx.stroke();
    }

    _sprite_Boss(ctx, w, h) {
        const cx = w/2;
        // DOOM CYBERDEMON — massive, mechanical/flesh hybrid, absolute unit

        // Infernal aura
        const aura = ctx.createRadialGradient(cx, h*0.4, 10, cx, h*0.4, 62);
        aura.addColorStop(0, 'rgba(255,40,0,0.2)');
        aura.addColorStop(0.5, 'rgba(200,0,0,0.1)');
        aura.addColorStop(1, 'rgba(100,0,0,0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);

        // Big shadow
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.beginPath();
        ctx.ellipse(cx, h-2, 34, 8, 0, 0, Math.PI*2);
        ctx.fill();

        // MASSIVE legs — one metal, one flesh
        // Flesh leg
        ctx.fillStyle = '#7A3020';
        ctx.fillRect(cx-18, 72, 14, h-74);
        ctx.fillStyle = '#6A2818';
        ctx.fillRect(cx-16, 80, 4, 20);
        // Metal leg (cybernetic)
        ctx.fillStyle = '#5A5A5A';
        ctx.fillRect(cx+4, 72, 14, h-74);
        ctx.fillStyle = '#777777';
        ctx.fillRect(cx+6, 76, 2, h-80);
        ctx.fillStyle = '#444444';
        ctx.fillRect(cx+4, 82, 14, 3);
        ctx.fillRect(cx+4, 92, 14, 3);
        // Hydraulic piston
        ctx.fillStyle = '#888888';
        ctx.fillRect(cx+16, 78, 3, 16);

        // Hooves/feet
        ctx.fillStyle = '#4A1A0A';
        ctx.fillRect(cx-20, h-8, 16, 8);
        ctx.fillStyle = '#666666';
        ctx.fillRect(cx+2, h-8, 18, 8);

        // Enormous torso — exposed flesh with metal plates
        ctx.fillStyle = '#8A3828';
        ctx.beginPath();
        ctx.moveTo(cx-26, 28);
        ctx.lineTo(cx-30, 74);
        ctx.lineTo(cx+30, 74);
        ctx.lineTo(cx+26, 28);
        ctx.closePath();
        ctx.fill();

        // Ribcage exposed (DOOM GORE)
        ctx.fillStyle = '#6A2018';
        ctx.fillRect(cx-18, 40, 36, 20);
        ctx.strokeStyle = '#CCBBAA';
        ctx.lineWidth = 2;
        for (let r = 0; r < 5; r++) {
            ctx.beginPath();
            ctx.moveTo(cx-14, 42+r*4);
            ctx.quadraticCurveTo(cx, 44+r*4, cx+14, 42+r*4);
            ctx.stroke();
        }
        // Guts visible between ribs
        ctx.fillStyle = '#AA4040';
        ctx.beginPath();ctx.ellipse(cx-4, 50, 4, 3, 0, 0, Math.PI*2);ctx.fill();
        ctx.fillStyle = '#884040';
        ctx.beginPath();ctx.ellipse(cx+5, 52, 3, 4, 0, 0, Math.PI*2);ctx.fill();

        // Metal armor plates bolted on
        ctx.fillStyle = '#5A5A5A';
        ctx.fillRect(cx-28, 30, 10, 18);
        ctx.fillRect(cx+18, 30, 10, 18);
        this._bevel(ctx, cx-28, 30, 10, 18, 'rgba(200,200,200,0.15)', 'rgba(0,0,0,0.3)');
        this._bevel(ctx, cx+18, 30, 10, 18, 'rgba(200,200,200,0.15)', 'rgba(0,0,0,0.3)');
        // Bolts
        ctx.fillStyle = '#888888';
        ctx.beginPath();ctx.arc(cx-23, 34, 1.5, 0, Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(cx-23, 44, 1.5, 0, Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(cx+23, 34, 1.5, 0, Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(cx+23, 44, 1.5, 0, Math.PI*2);ctx.fill();

        // Left arm — flesh, massive, clawed
        ctx.fillStyle = '#8A3828';
        ctx.beginPath();
        ctx.moveTo(cx-26, 32);ctx.lineTo(cx-40, 52);ctx.lineTo(cx-36, 60);ctx.lineTo(cx-22, 42);
        ctx.closePath();ctx.fill();
        ctx.fillStyle = '#9A4838';
        ctx.fillRect(cx-42, 54, 10, 10);
        // Claws
        ctx.fillStyle = '#CCAA66';
        for (let c2 = 0; c2 < 3; c2++) {
            ctx.beginPath();
            ctx.moveTo(cx-42+c2*4, 62);
            ctx.lineTo(cx-44+c2*4, 70);
            ctx.lineTo(cx-40+c2*4, 62);
            ctx.fill();
        }
        // Blood on claws
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(cx-43, 66, 2, 3);
        ctx.fillRect(cx-37, 64, 2, 4);

        // Right arm — ROCKET LAUNCHER (cybernetic)
        ctx.fillStyle = '#5A5A5A';
        ctx.beginPath();
        ctx.moveTo(cx+26, 32);ctx.lineTo(cx+36, 22);ctx.lineTo(cx+42, 26);ctx.lineTo(cx+30, 38);
        ctx.closePath();ctx.fill();
        // Launcher barrel
        ctx.fillStyle = '#444444';
        ctx.fillRect(cx+36, 10, 8, 20);
        ctx.fillStyle = '#333333';
        ctx.fillRect(cx+37, 6, 6, 6);
        // Barrel opening
        ctx.fillStyle = '#1A1A1A';
        ctx.beginPath();ctx.arc(cx+40, 8, 3, 0, Math.PI*2);ctx.fill();
        // Ammo feed
        ctx.fillStyle = '#666666';
        ctx.fillRect(cx+42, 18, 4, 12);
        // Red warning light
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();ctx.arc(cx+44, 14, 2, 0, Math.PI*2);ctx.fill();
        ctx.fillStyle = 'rgba(255,0,0,0.3)';
        ctx.beginPath();ctx.arc(cx+44, 14, 4, 0, Math.PI*2);ctx.fill();

        // Head — demonic skull face, massive horns
        ctx.fillStyle = '#7A2818';
        ctx.fillRect(cx-14, 4, 28, 26);
        // Skull-like face
        ctx.fillStyle = '#9A4030';
        ctx.fillRect(cx-10, 10, 20, 16);

        // Huge horns (curved forward like a bull)
        ctx.fillStyle = '#AA8844';
        ctx.beginPath();ctx.moveTo(cx-12, 8);ctx.quadraticCurveTo(cx-28, -6, cx-18, -10);ctx.lineTo(cx-14, 4);ctx.closePath();ctx.fill();
        ctx.beginPath();ctx.moveTo(cx+12, 8);ctx.quadraticCurveTo(cx+28, -6, cx+18, -10);ctx.lineTo(cx+14, 4);ctx.closePath();ctx.fill();
        // Horn tips
        ctx.fillStyle = '#886633';
        ctx.beginPath();ctx.arc(cx-18, -10, 2, 0, Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(cx+18, -10, 2, 0, Math.PI*2);ctx.fill();

        // Cybernetic eye (one flesh, one robot)
        ctx.fillStyle = '#FF0000';
        ctx.shadowColor = '#FF0000';
        ctx.shadowBlur = 12;
        ctx.fillRect(cx-9, 14, 6, 5);
        // Robot eye
        ctx.fillStyle = '#FF4400';
        ctx.fillRect(cx+3, 14, 6, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx+4, 15, 2, 2);
        // Metal plate around robot eye
        ctx.fillStyle = '#666666';
        ctx.fillRect(cx+2, 13, 8, 1);
        ctx.fillRect(cx+2, 19, 8, 1);
        ctx.shadowBlur = 0;

        // Mouth — MASSIVE with rows of teeth
        ctx.fillStyle = '#2A0000';
        ctx.fillRect(cx-10, 22, 20, 8);
        // Upper teeth
        ctx.fillStyle = '#DDDDAA';
        for (let t = 0; t < 8; t++) {
            ctx.fillRect(cx - 9 + t*2.5, 22, 2, 3 + Math.random()*2);
        }
        // Lower teeth
        for (let t = 0; t < 8; t++) {
            const th = 2 + Math.random()*2;
            ctx.fillRect(cx - 9 + t*2.5, 30 - th, 2, th);
        }
        // Blood everywhere
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(cx-8, 30, 16, 2);
        for (let d = 0; d < 4; d++) {
            this._bloodDrip(ctx, cx - 6 + d*4, 30, 4 + Math.random()*8);
        }

        // Fire particles
        for (let i = 0; i < 8; i++) {
            const fx = cx - 40 + Math.random()*80;
            const fy = Math.random()*h;
            ctx.fillStyle = `rgba(255,${60+Math.random()*100|0},0,${0.2+Math.random()*0.3})`;
            ctx.fillRect(fx, fy, 2+Math.random()*3, 2+Math.random()*3);
        }
    }

    // Pain frame — use attack/pain frame from sheet if available, tinted red
    generateEnemyPainSprite(type) {
        const cfg = this._spriteConfig[type];
        const img = this._images[type];
        let base;
        if (img && cfg && cfg.pain) {
            base = this._extractFrame(img, cfg.pain, 128, 128, cfg.hasCyan);
        } else {
            base = this.generateEnemySprite(type);
        }
        const ctx = base.getContext('2d');
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(0, 0, 128, 128);
        ctx.fillStyle = 'rgba(255,0,0,0.35)';
        ctx.fillRect(0, 0, 128, 128);
        return base;
    }

    // Dead enemy — use death frame from sprite sheet, or gory fallback
    generateEnemyDeadSprite(type) {
        const cfg = this._spriteConfig[type];
        const img = this._images[type];
        if (img && cfg && cfg.death) {
            // Use death frame from sprite sheet
            const c = this._createCanvas(128, 64);
            const ctx = c.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            const frame = this._extractFrame(img, cfg.death, 100, 56, cfg.hasCyan);
            ctx.drawImage(frame, 14, 4);
            // Add blood pool underneath
            ctx.globalCompositeOperation = 'destination-over';
            ctx.fillStyle = '#6B0000';
            ctx.beginPath();
            ctx.ellipse(64, 44, 40, 14, 0, 0, Math.PI*2);
            ctx.fill();
            ctx.fillStyle = '#4A0000';
            ctx.beginPath();
            ctx.ellipse(64, 46, 46, 16, 0, 0, Math.PI*2);
            ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
            return c;
        }

        const c = this._createCanvas(128, 64);
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        const data = ENEMIES_DATA[type];
        const baseColor = '#' + data.spriteColor.toString(16).padStart(6, '0');

        // Big blood pool
        ctx.fillStyle = '#4A0000';
        ctx.beginPath();
        ctx.ellipse(64, 44, 44, 16, 0, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#6B0000';
        ctx.beginPath();
        ctx.ellipse(64, 42, 36, 12, 0.1, 0, Math.PI*2);
        ctx.fill();
        // Blood shine
        ctx.fillStyle = '#8B1010';
        ctx.beginPath();
        ctx.ellipse(52, 40, 10, 5, -0.2, 0, Math.PI*2);
        ctx.fill();

        // Mangled corpse
        ctx.fillStyle = baseColor;
        ctx.fillRect(28, 22, 72, 18);
        // Limb sticking out
        ctx.fillRect(20, 30, 14, 6);
        ctx.fillRect(94, 26, 16, 6);
        // Exposed bone
        ctx.fillStyle = '#CCBBAA';
        ctx.fillRect(96, 28, 8, 2);
        // Guts spilling
        ctx.fillStyle = '#884040';
        ctx.beginPath();
        ctx.ellipse(58, 36, 8, 4, 0, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#AA5050';
        ctx.beginPath();
        ctx.ellipse(66, 38, 5, 3, 0.4, 0, Math.PI*2);
        ctx.fill();

        // Head (detached or crushed depending on type)
        if (type === 'boss') {
            // Crown fragment
            ctx.fillStyle = '#FFDD00';
            ctx.fillRect(22, 24, 8, 3);
        }
        const headColor = type === 'cultist' || type === 'boss' ? '#5A3020' : '#7A8A50';
        ctx.fillStyle = headColor;
        ctx.beginPath();
        ctx.ellipse(30, 28, 7, 6, 0.3, 0, Math.PI*2);
        ctx.fill();
        // X eyes (dead)
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.beginPath();ctx.moveTo(27, 26);ctx.lineTo(30, 29);ctx.stroke();
        ctx.beginPath();ctx.moveTo(30, 26);ctx.lineTo(27, 29);ctx.stroke();

        return c;
    }

    // =================================================================
    // WEAPONS — First person Doom-style (barrels pointing UP, hands below)
    // Canvas is 256x256. Sprite is placed at bottom of screen.
    // Top of canvas ≈ middle of screen, bottom ≈ off-screen bottom.
    // So gun should be drawn in upper half, hands in middle, arms go to bottom.
    // =================================================================

    // Helper: draw a hand sprite (120x222) onto a 256x256 canvas — NO CROP
    _drawHandSprite(img, extraTopRoom) {
        const c = this._createCanvas(256, 256);
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        // Fit entire image inside canvas, no crop at all
        // 120x222 → keep aspect ratio, fit in height
        const sh = 256;
        const sw = (120 / 222) * sh; // ~138
        // Calé à droite, entièrement visible (aucun pixel hors canvas)
        const dx = 256 - sw;
        const dy = 0;
        ctx.drawImage(img, dx, dy, sw, sh);
        return c;
    }

    generateShotgunSprite() {
        if (this._images.gun_idle) {
            return this._drawHandSprite(this._images.gun_idle);
        }
        const c = this._createCanvas(256, 256);
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, 256, 256);

        // Offset slightly right like Doom
        const ox = 18;

        // === TWO BARRELS pointing UP (foreshortened perspective) ===
        // Left barrel
        ctx.fillStyle = '#3A3A3A';
        ctx.beginPath();
        ctx.moveTo(108+ox, 10); ctx.lineTo(120+ox, 10);
        ctx.lineTo(124+ox, 100); ctx.lineTo(104+ox, 100);
        ctx.closePath(); ctx.fill();
        // Right barrel
        ctx.beginPath();
        ctx.moveTo(134+ox, 10); ctx.lineTo(146+ox, 10);
        ctx.lineTo(150+ox, 100); ctx.lineTo(130+ox, 100);
        ctx.closePath(); ctx.fill();

        // Barrel highlights (left edge lighter)
        ctx.fillStyle = '#4E4E4E';
        ctx.fillRect(108+ox, 10, 3, 90);
        ctx.fillRect(134+ox, 10, 3, 90);
        // Barrel shadow (right edge darker)
        ctx.fillStyle = '#2A2A2A';
        ctx.fillRect(118+ox, 10, 3, 90);
        ctx.fillRect(144+ox, 10, 3, 90);

        // Barrel openings (muzzle — dark circles at top)
        ctx.fillStyle = '#080808';
        ctx.beginPath(); ctx.ellipse(114+ox, 12, 6, 4, 0, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(140+ox, 12, 6, 4, 0, 0, Math.PI*2); ctx.fill();
        // Muzzle rim
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(114+ox, 12, 6, 4, 0, 0, Math.PI*2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(140+ox, 12, 6, 4, 0, 0, Math.PI*2); ctx.stroke();

        // Barrel bands (metal rings)
        for (const by of [35, 65]) {
            ctx.fillStyle = '#555';
            ctx.fillRect(104+ox, by, 48, 4);
            ctx.fillStyle = 'rgba(255,255,255,0.08)';
            ctx.fillRect(104+ox, by, 48, 1);
            ctx.fillStyle = 'rgba(0,0,0,0.15)';
            ctx.fillRect(104+ox, by+3, 48, 1);
        }

        // Front sight (small nub between barrels)
        ctx.fillStyle = '#666';
        ctx.fillRect(125+ox, 8, 4, 6);

        // === RECEIVER (body of gun below barrels) ===
        ctx.fillStyle = '#404040';
        ctx.fillRect(98+ox, 100, 58, 30);
        // Receiver bevel
        ctx.fillStyle = '#505050';
        ctx.fillRect(98+ox, 100, 58, 2);
        ctx.fillStyle = '#2A2A2A';
        ctx.fillRect(98+ox, 128, 58, 2);
        // Ejection port
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(110+ox, 104, 20, 8);
        // Loading port (bottom)
        ctx.fillStyle = '#222';
        ctx.fillRect(112+ox, 126, 18, 4);

        // === PUMP GRIP (wood, horizontal below receiver) ===
        const pG = ctx.createLinearGradient(0, 130, 0, 155);
        pG.addColorStop(0, '#7B5230');
        pG.addColorStop(0.5, '#8B6240');
        pG.addColorStop(1, '#5A3216');
        ctx.fillStyle = pG;
        ctx.fillRect(88+ox, 132, 78, 22);
        // Pump ridges
        ctx.strokeStyle = 'rgba(0,0,0,0.12)';
        ctx.lineWidth = 1;
        for (let r = 0; r < 9; r++) {
            ctx.beginPath();ctx.moveTo(92+ox+r*8, 134);ctx.lineTo(92+ox+r*8, 152);ctx.stroke();
        }
        // Pump top/bottom edge
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(88+ox, 132, 78, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(88+ox, 152, 78, 2);

        // === TRIGGER AREA ===
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(127+ox, 134, 7, 0.2, Math.PI-0.2); ctx.stroke();
        ctx.fillStyle = '#444';
        ctx.fillRect(125+ox, 128, 3, 8);

        // === STOCK (angled down-right, going off screen) ===
        const sG = ctx.createLinearGradient(155+ox, 110, 230+ox, 200);
        sG.addColorStop(0, '#5A3A1A');
        sG.addColorStop(1, '#3A2008');
        ctx.fillStyle = sG;
        ctx.beginPath();
        ctx.moveTo(155+ox, 105); ctx.lineTo(165+ox, 105);
        ctx.lineTo(220+ox, 180); ctx.lineTo(226+ox, 256);
        ctx.lineTo(210+ox, 256); ctx.lineTo(155+ox, 132);
        ctx.closePath(); ctx.fill();
        // Stock highlight
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        ctx.beginPath();
        ctx.moveTo(156+ox, 106); ctx.lineTo(160+ox, 106);
        ctx.lineTo(212+ox, 200); ctx.lineTo(156+ox, 130);
        ctx.closePath(); ctx.fill();

        // === LEFT HAND (on pump, coming from bottom-left) ===
        // Arm
        ctx.fillStyle = '#C49668';
        ctx.beginPath();
        ctx.moveTo(70+ox, 256); ctx.lineTo(50+ox, 256);
        ctx.lineTo(78+ox, 148); ctx.lineTo(100+ox, 148);
        ctx.closePath(); ctx.fill();
        // Sleeve
        ctx.fillStyle = '#3A3A2A';
        ctx.beginPath();
        ctx.moveTo(68+ox, 256); ctx.lineTo(46+ox, 256);
        ctx.lineTo(56+ox, 210); ctx.lineTo(76+ox, 210);
        ctx.closePath(); ctx.fill();
        // Fingers on pump
        ctx.fillStyle = '#C49668';
        for (let f = 0; f < 4; f++) {
            ctx.fillRect(86+ox + f*10, 140, 8, 16);
            ctx.fillStyle = '#B08058';
            ctx.fillRect(86+ox + f*10, 148, 8, 2);
            ctx.fillStyle = '#C49668';
        }
        // Thumb (on top of pump)
        ctx.fillStyle = '#BA8A60';
        ctx.fillRect(118+ox, 128, 10, 6);

        // === RIGHT HAND (on trigger/stock, coming from bottom-right) ===
        ctx.fillStyle = '#C49668';
        ctx.beginPath();
        ctx.moveTo(185+ox, 256); ctx.lineTo(205+ox, 256);
        ctx.lineTo(172+ox, 140); ctx.lineTo(156+ox, 140);
        ctx.closePath(); ctx.fill();
        // Sleeve
        ctx.fillStyle = '#3A3A2A';
        ctx.beginPath();
        ctx.moveTo(188+ox, 256); ctx.lineTo(210+ox, 256);
        ctx.lineTo(200+ox, 200); ctx.lineTo(182+ox, 200);
        ctx.closePath(); ctx.fill();
        // Fingers curled around grip
        ctx.fillStyle = '#C49668';
        for (let f = 0; f < 3; f++) {
            ctx.fillRect(153+ox + f*7, 134, 6, 14);
            ctx.fillStyle = '#B08058';
            ctx.fillRect(153+ox + f*7, 141, 6, 2);
            ctx.fillStyle = '#C49668';
        }
        // Trigger finger
        ctx.fillStyle = '#C49668';
        ctx.fillRect(124+ox, 130, 5, 10);

        return c;
    }

    generateShotgunFireSprite() {
        if (this._images.gun_fire) {
            return this._drawHandSprite(this._images.gun_fire, true);
        }
        const c = this.generateShotgunSprite();
        const ctx = c.getContext('2d');
        const ox = 18;

        // BIG muzzle flash at barrel openings (top of sprite)
        const fx = 127+ox, fy = 8;
        ctx.fillStyle = 'rgba(255,200,50,0.4)';
        ctx.beginPath();ctx.arc(fx, fy, 40, 0, Math.PI*2);ctx.fill();
        ctx.fillStyle = '#FFAA00';
        ctx.beginPath();ctx.arc(fx, fy, 24, 0, Math.PI*2);ctx.fill();
        ctx.fillStyle = '#FFDDAA';
        ctx.beginPath();ctx.arc(fx, fy, 14, 0, Math.PI*2);ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();ctx.arc(fx, fy, 6, 0, Math.PI*2);ctx.fill();
        // Sparks
        ctx.strokeStyle = 'rgba(255,200,0,0.5)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
            const a = Math.random()*Math.PI*2;
            const l = 18 + Math.random()*28;
            ctx.beginPath();
            ctx.moveTo(fx + Math.cos(a)*10, fy + Math.sin(a)*10);
            ctx.lineTo(fx + Math.cos(a)*l, fy + Math.sin(a)*l);
            ctx.stroke();
        }
        return c;
    }

    // Fist — first person, arm coming from bottom
    generateFistAltSprite() {
        if (this._images.fist_alt) {
            return this._drawHandSprite(this._images.fist_alt);
        }
        return this.generateFistSprite(false);
    }

    generateFistSprite(isLeft) {
        // isLeft=false → idle (right fist), isLeft=true → punch (fire frame)
        const img = isLeft ? this._images.fist_punch : this._images.fist_idle;
        if (img) {
            return this._drawHandSprite(img);
        }
        const c = this._createCanvas(256, 256);
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, 256, 256);

        // Offset: idle = right side, swing = left side (centered punch)
        const cx = isLeft ? 128 : 170;
        const cy = isLeft ? 100 : 120;

        // === ARM coming from bottom ===
        const armG = ctx.createLinearGradient(cx-24, 0, cx+24, 0);
        armG.addColorStop(0, '#A07850');
        armG.addColorStop(0.5, '#C49668');
        armG.addColorStop(1, '#A07850');
        ctx.fillStyle = armG;
        // Arm shaft (perspective — wider at bottom)
        ctx.beginPath();
        ctx.moveTo(cx - 20, cy + 30);
        ctx.lineTo(cx - 30, 260);
        ctx.lineTo(cx + 40, 260);
        ctx.lineTo(cx + 24, cy + 30);
        ctx.closePath();
        ctx.fill();

        // Sleeve cuff
        ctx.fillStyle = '#3A3A2A';
        ctx.beginPath();
        ctx.moveTo(cx - 28, 220);
        ctx.lineTo(cx - 34, 260);
        ctx.lineTo(cx + 44, 260);
        ctx.lineTo(cx + 28, 220);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#4A4A3A';
        ctx.fillRect(cx - 28, 218, 56, 4);

        // Wrist bandage
        ctx.fillStyle = '#CCBBAA';
        ctx.fillRect(cx - 22, cy + 28, 46, 10);
        ctx.fillStyle = 'rgba(120,0,0,0.15)';
        ctx.fillRect(cx - 10, cy + 30, 16, 6);

        // === FIST ===
        const fG = ctx.createLinearGradient(cx-22, cy, cx+28, cy);
        fG.addColorStop(0, '#996644');
        fG.addColorStop(0.4, '#C49060');
        fG.addColorStop(0.8, '#C49060');
        fG.addColorStop(1, '#996644');
        ctx.fillStyle = fG;
        ctx.beginPath();
        ctx.moveTo(cx - 20, cy + 4);
        ctx.lineTo(cx + 26, cy + 4);
        ctx.quadraticCurveTo(cx + 32, cy + 8, cx + 32, cy + 14);
        ctx.lineTo(cx + 32, cy + 28);
        ctx.quadraticCurveTo(cx + 32, cy + 34, cx + 26, cy + 34);
        ctx.lineTo(cx - 20, cy + 34);
        ctx.quadraticCurveTo(cx - 26, cy + 34, cx - 26, cy + 28);
        ctx.lineTo(cx - 26, cy + 14);
        ctx.quadraticCurveTo(cx - 26, cy + 4, cx - 20, cy + 4);
        ctx.closePath();
        ctx.fill();

        // Knuckles
        for (let i = 0; i < 4; i++) {
            const kx = cx - 18 + i * 12;
            ctx.fillStyle = '#B08050';
            ctx.beginPath();ctx.arc(kx + 5, cy + 3, 6, Math.PI, 0);ctx.fill();
            // Bruise
            ctx.fillStyle = `rgba(${140+Math.random()*40|0},${Math.random()*20|0},${Math.random()*20|0},0.3)`;
            ctx.beginPath();ctx.arc(kx + 5, cy + 2, 3, 0, Math.PI*2);ctx.fill();
            // Finger crease
            ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            ctx.lineWidth = 1;
            ctx.beginPath();ctx.moveTo(kx, cy + 6);ctx.lineTo(kx, cy + 32);ctx.stroke();
        }

        // Blood on knuckles
        ctx.fillStyle = 'rgba(140,0,0,0.3)';
        ctx.fillRect(cx - 16, cy, 28, 4);

        // Thumb (on the side)
        ctx.fillStyle = '#BA8A60';
        if (!isLeft) {
            ctx.beginPath();
            ctx.moveTo(cx - 20, cy + 10);
            ctx.quadraticCurveTo(cx - 34, cy + 8, cx - 32, cy + 22);
            ctx.quadraticCurveTo(cx - 30, cy + 34, cx - 20, cy + 30);
            ctx.closePath();ctx.fill();
        } else {
            ctx.beginPath();
            ctx.moveTo(cx + 26, cy + 10);
            ctx.quadraticCurveTo(cx + 40, cy + 8, cx + 38, cy + 22);
            ctx.quadraticCurveTo(cx + 36, cy + 34, cx + 26, cy + 30);
            ctx.closePath();ctx.fill();
        }

        return c;
    }

    // NPC — scared survivor, bloodied
    generateNPCSprite() {
        const w = 128, h = 128;
        const c = this._createCanvas(w, h);
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = false;
        const cx = w/2;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();ctx.ellipse(cx, h-6, 16, 4, 0, 0, Math.PI*2);ctx.fill();

        // Shoes (dirty)
        ctx.fillStyle = '#3A3028';
        ctx.fillRect(cx-14, h-12, 10, 8);
        ctx.fillRect(cx+4, h-12, 10, 8);

        // Legs (torn jeans)
        ctx.fillStyle = '#3A4466';
        ctx.fillRect(cx-12, 74, 10, h-86);
        ctx.fillRect(cx+2, 74, 10, h-86);
        // Torn knee
        ctx.fillStyle = '#BBAA88';
        ctx.fillRect(cx-10, 86, 5, 4);

        // Torso (dirty white shirt, blood-stained)
        ctx.fillStyle = '#AAAAAA';
        ctx.fillRect(cx-16, 38, 32, 38);
        // Blood stains on shirt
        ctx.fillStyle = 'rgba(140,20,20,0.35)';
        ctx.fillRect(cx+4, 44, 10, 14);
        ctx.fillRect(cx-12, 60, 8, 8);
        // Ripped collar
        ctx.fillStyle = '#999999';
        ctx.fillRect(cx-6, 36, 12, 4);

        // Arms (raised defensively)
        ctx.fillStyle = '#AAAAAA';
        ctx.fillRect(cx-22, 40, 8, 22);
        ctx.fillRect(cx+14, 38, 8, 24);
        // Hands (dirty)
        ctx.fillStyle = '#C4A078';
        ctx.fillRect(cx-22, 60, 6, 6);
        ctx.fillRect(cx+16, 60, 6, 6);
        // Bandaged hand
        ctx.fillStyle = '#CCBBAA';
        ctx.fillRect(cx+16, 60, 6, 4);
        ctx.fillStyle = 'rgba(120,0,0,0.25)';
        ctx.fillRect(cx+17, 61, 4, 2);

        // Neck
        ctx.fillStyle = '#C4A078';
        ctx.fillRect(cx-4, 32, 8, 8);

        // Head
        ctx.fillStyle = '#C4A078';
        ctx.fillRect(cx-10, 10, 20, 24);
        ctx.fillRect(cx-12, 18, 4, 8);
        ctx.fillRect(cx+8, 18, 4, 8);

        // Messy hair
        ctx.fillStyle = '#4A3A1A';
        ctx.fillRect(cx-11, 8, 22, 10);
        ctx.fillRect(cx-12, 10, 4, 6);
        ctx.fillRect(cx+9, 10, 3, 8);
        // Hair sticking up (stressed)
        ctx.fillRect(cx-6, 4, 2, 6);
        ctx.fillRect(cx+2, 5, 2, 5);

        // Scared wide eyes
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx-7, 18, 6, 6);
        ctx.fillRect(cx+1, 18, 6, 6);
        // Tiny pupils (terrified)
        ctx.fillStyle = '#334455';
        ctx.fillRect(cx-5, 20, 3, 3);
        ctx.fillRect(cx+3, 20, 3, 3);
        ctx.fillStyle = '#000000';
        ctx.fillRect(cx-4, 21, 1, 1);
        ctx.fillRect(cx+4, 21, 1, 1);

        // Eyebrows (raised, scared)
        ctx.fillStyle = '#4A3A1A';
        ctx.fillRect(cx-7, 16, 5, 2);
        ctx.fillRect(cx+2, 16, 5, 2);

        // Open mouth (screaming)
        ctx.fillStyle = '#3A1A1A';
        ctx.fillRect(cx-4, 28, 8, 5);
        ctx.fillStyle = '#DDDDCC';
        ctx.fillRect(cx-3, 28, 6, 1);

        // Bruise on cheek
        ctx.fillStyle = 'rgba(100,40,80,0.25)';
        ctx.beginPath();ctx.arc(cx+6, 24, 3, 0, Math.PI*2);ctx.fill();

        // Cut on forehead
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(cx-3, 12, 6, 1);
        this._bloodDrip(ctx, cx+2, 12, 6);

        // "!" marker — urgent, panicked
        ctx.fillStyle = '#FF4444';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', cx, 6);
        ctx.strokeStyle = '#880000';
        ctx.lineWidth = 1;
        ctx.strokeText('!', cx, 6);
        ctx.textAlign = 'start';

        return c;
    }

    // Pickups — grungy doom style
    generatePickupSprite(type) {
        const c = this._createCanvas(64, 64);
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, 64, 64);
        ctx.imageSmoothingEnabled = false;

        if (type === 'health') {
            // DOOM medikit — battered white box with red cross
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.beginPath();ctx.ellipse(32, 56, 20, 4, 0, 0, Math.PI*2);ctx.fill();

            // Box body (dirty white)
            ctx.fillStyle = '#CCCCBB';
            ctx.fillRect(8, 16, 48, 36);
            this._bevel(ctx, 8, 16, 48, 36);
            // Dirt/stains
            ctx.fillStyle = 'rgba(80,60,40,0.15)';
            ctx.fillRect(12, 38, 20, 10);
            ctx.fillStyle = 'rgba(120,0,0,0.1)';
            ctx.fillRect(38, 20, 14, 12);

            // Lid seam
            ctx.fillStyle = '#AAAAAA';
            ctx.fillRect(10, 28, 44, 2);

            // Handle
            ctx.fillStyle = '#888888';
            ctx.fillRect(26, 12, 12, 6);
            this._bevel(ctx, 26, 12, 12, 6);

            // Red cross (slightly worn)
            ctx.fillStyle = '#CC0000';
            ctx.fillRect(26, 18, 12, 30);
            ctx.fillRect(16, 26, 32, 14);
            // Cross wear
            ctx.fillStyle = 'rgba(200,200,200,0.1)';
            ctx.fillRect(28, 20, 2, 8);

            // Latch
            ctx.fillStyle = '#999999';
            ctx.fillRect(30, 48, 4, 4);

        } else if (type === 'ammo_shells') {
            // DOOM shell box — olive drab military box
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.beginPath();ctx.ellipse(32, 58, 18, 3, 0, 0, Math.PI*2);ctx.fill();

            // Box
            ctx.fillStyle = '#5A6A3A';
            ctx.fillRect(8, 18, 48, 36);
            this._bevel(ctx, 8, 18, 48, 36);
            // Lid
            ctx.fillStyle = '#6A7A4A';
            ctx.fillRect(8, 16, 48, 8);
            this._bevel(ctx, 8, 16, 48, 8);

            // Stenciled text
            ctx.fillStyle = '#2A3A1A';
            ctx.font = 'bold 7px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('12 GAUGE', 32, 34);
            ctx.font = '5px monospace';
            ctx.fillText('00 BUCK', 32, 42);
            ctx.fillText('x25', 32, 49);
            ctx.textAlign = 'start';

            // Shells poking out top
            for (let i = 0; i < 5; i++) {
                const sx = 14 + i*8;
                // Red hull
                ctx.fillStyle = '#AA2222';
                ctx.fillRect(sx, 8, 6, 10);
                // Brass base
                ctx.fillStyle = '#BBA844';
                ctx.fillRect(sx, 8, 6, 3);
                // Primer
                ctx.fillStyle = '#998833';
                ctx.beginPath();ctx.arc(sx+3, 9, 1, 0, Math.PI*2);ctx.fill();
            }

            // Scuff marks
            ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            ctx.lineWidth = 1;
            ctx.beginPath();ctx.moveTo(12, 30);ctx.lineTo(30, 35);ctx.stroke();

        } else if (CONST.KEY_TYPES.includes(type)) {
            // DOOM-style keycard — colored card with metallic teeth
            const color = CONST.KEY_COLORS[type] || '#FFFFFF';

            // Shadow
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.beginPath();ctx.ellipse(32, 58, 16, 3, 0, 0, Math.PI*2);ctx.fill();

            // Card body
            ctx.fillStyle = color;
            ctx.fillRect(12, 12, 40, 40);
            this._bevel(ctx, 12, 12, 40, 40);

            // Darker stripe (magnetic strip)
            const darkerColor = this._darkenColor(color, 0.5);
            ctx.fillStyle = darkerColor;
            ctx.fillRect(12, 40, 40, 8);

            // Metallic teeth at bottom
            ctx.fillStyle = '#AAAAAA';
            for (let i = 0; i < 6; i++) {
                const tx = 16 + i * 6;
                ctx.fillRect(tx, 48, 4, 4);
                ctx.fillStyle = '#888888';
                ctx.fillRect(tx, 50, 4, 2);
                ctx.fillStyle = '#AAAAAA';
            }

            // Key symbol (circle + line)
            ctx.fillStyle = '#FFFFFF';
            ctx.globalAlpha = 0.6;
            ctx.beginPath();ctx.arc(32, 26, 8, 0, Math.PI*2);ctx.fill();
            ctx.fillRect(30, 26, 4, 14);
            // Notches
            ctx.fillRect(34, 34, 4, 3);
            ctx.fillRect(34, 30, 3, 3);
            ctx.globalAlpha = 1.0;

            // Glint
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.fillRect(14, 14, 8, 3);
        }

        return c;
    }

    _darkenColor(hex, factor) {
        const r = parseInt(hex.slice(1,3), 16);
        const g = parseInt(hex.slice(3,5), 16);
        const b = parseInt(hex.slice(5,7), 16);
        return `rgb(${Math.floor(r*factor)},${Math.floor(g*factor)},${Math.floor(b*factor)})`;
    }

    getWallMaterial(wallType) {
        return this.materials['wall' + wallType] || this.materials.wall1;
    }
}
