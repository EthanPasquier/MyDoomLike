// ============================================================
// LEVELS — 4 vertical level definitions with modular helpers
// ============================================================

// ============ HELPER FUNCTIONS ============

// Create a grid filled with a value
function createGrid(w, h, val) {
    const grid = [];
    for (let y = 0; y < h; y++) {
        grid.push(new Array(w).fill(val));
    }
    return grid;
}

// Set border walls
function setBorders(grid, w, h, wallType) {
    for (let x = 0; x < w; x++) { grid[0][x] = wallType; grid[h-1][x] = wallType; }
    for (let y = 0; y < h; y++) { grid[y][0] = wallType; grid[y][w-1] = wallType; }
}

// Set a horizontal wall line with optional gap
function hWall(grid, y, x1, x2, wallType, gapX) {
    for (let x = x1; x <= x2; x++) {
        if (x !== gapX) grid[y][x] = wallType;
    }
}

// Set a vertical wall line with optional gap
function vWall(grid, x, y1, y2, wallType, gapY) {
    for (let y = y1; y <= y2; y++) {
        if (y !== gapY) grid[y][x] = wallType;
    }
}

// Fill a rectangular area
function fillRect(grid, x1, y1, x2, y2, val) {
    for (let y = y1; y <= y2; y++)
        for (let x = x1; x <= x2; x++)
            grid[y][x] = val;
}

// Create a room: walls around perimeter, interior cleared
function room(grid, x1, y1, x2, y2, wallType) {
    hWall(grid, y1, x1, x2, wallType);
    hWall(grid, y2, x1, x2, wallType);
    vWall(grid, x1, y1, y2, wallType);
    vWall(grid, x2, y1, y2, wallType);
    fillRect(grid, x1+1, y1+1, x2-1, y2-1, 0);
}

// Create a corridor (straight or L-shaped) between two points
function corridor(grid, x1, y1, x2, y2, width) {
    const hw = Math.floor(width / 2);
    // Horizontal segment from x1 to x2 at y1
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    for (let x = minX; x <= maxX; x++) {
        for (let w = -hw; w <= hw; w++) {
            const yy = y1 + w;
            if (yy >= 0 && yy < grid.length) grid[yy][x] = 0;
        }
    }
    // Vertical segment from y1 to y2 at x2
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    for (let y = minY; y <= maxY; y++) {
        for (let w = -hw; w <= hw; w++) {
            const xx = x2 + w;
            if (xx >= 0 && xx < grid[0].length) grid[y][xx] = 0;
        }
    }
}

// Make a gap in a wall for a door
function doorGap(grid, x, y) {
    grid[y][x] = 0;
}

// Create a grid of pillars
function pillars(grid, x1, y1, x2, y2, sx, sy, wallType) {
    for (let y = y1; y <= y2; y += sy) {
        for (let x = x1; x <= x2; x += sx) {
            grid[y][x] = wallType;
        }
    }
}

// Create a trap room definition
function trapRoomDef(id, zone, doorCells, enemies) {
    return { id, triggerZone: zone, doors: doorCells, enemies };
}

// Create a locked door definition
function lockedDoor(cellX, cellZ, orient, keyType) {
    return { cellX, cellZ, orientation: orient, locked: true, keyType };
}

// ============================
// LEVEL 1: Beach Landing (20×48) — Vertical
// Spawn south, exit north. No keys (intro level).
// ============================
function buildLevel1() {
    const W = 20, H = 48;
    const grid = createGrid(W, H, 0);
    setBorders(grid, W, H, 1);

    // --- Southern beach area (spawn zone) ---
    // Dock walls on the sides
    vWall(grid, 3, 40, 46, 2);
    vWall(grid, 16, 40, 46, 2);

    // Rocky outcrops along the beach
    fillRect(grid, 7, 38, 8, 39, 3);
    fillRect(grid, 13, 36, 14, 37, 3);
    grid[42][10] = 3;
    grid[44][13] = 3;

    // --- Winding beach path northward ---
    // West wall narrowing
    vWall(grid, 2, 30, 38, 1);
    // East wall narrowing
    vWall(grid, 17, 30, 38, 1);

    // Mid-beach chokepoint
    hWall(grid, 34, 3, 9, 3);
    grid[34][6] = 0; // gap
    hWall(grid, 34, 11, 16, 3);

    // Rock formations mid-path
    fillRect(grid, 5, 28, 6, 29, 3);
    fillRect(grid, 14, 30, 15, 31, 3);
    grid[26][10] = 3;

    // --- Passage to building (wider, clear path) ---
    vWall(grid, 3, 18, 26, 1);
    vWall(grid, 16, 18, 26, 1);

    // --- Northern building (exit) ---
    // Simple open room — easy to find exit
    room(grid, 4, 2, 15, 14, 2);
    // Wide entrance from south (no door, just open)
    doorGap(grid, 9, 14);
    doorGap(grid, 10, 14);
    doorGap(grid, 11, 14);
    // Decorative columns only
    grid[6][7] = 4; grid[6][13] = 4;
    grid[10][7] = 4; grid[10][13] = 4;

    // --- Clear passage between beach and building ---
    // Make sure the area y=14 to y=20 is unobstructed
    // (Already open since grid starts as 0)

    return {
        name: "Beach Landing",
        subtitle: "L'île d'Epstein — Rive Est",
        width: W, height: H,
        cellSize: CONST.CELL_SIZE,
        grid: grid,
        ceilingHeight: CONST.CEILING_HEIGHT,
        playerSpawn: { cellX: 10, cellZ: 45, angle: 0 },
        exit: { cellX: 10, cellZ: 3 },
        doors: [],
        enemies: [
            { type: 'cultist', cellX: 8, cellZ: 40 },
            { type: 'cultist', cellX: 12, cellZ: 38 },
            { type: 'cultist', cellX: 6, cellZ: 33 },
            { type: 'guard', cellX: 15, cellZ: 32 },
            { type: 'cultist', cellX: 10, cellZ: 27 },
            { type: 'cultist', cellX: 8, cellZ: 22 },
            { type: 'guard', cellX: 12, cellZ: 21 },
            { type: 'guard', cellX: 8, cellZ: 10 },
            { type: 'cultist', cellX: 12, cellZ: 6 },
        ],
        npcs: [
            { id: 'survivor', cellX: 5, cellZ: 44, dialogueKey: 'beach_survivor' },
        ],
        pickups: [
            { type: 'ammo_shells', cellX: 15, cellZ: 42 },
            { type: 'health', cellX: 6, cellZ: 35 },
            { type: 'ammo_shells', cellX: 13, cellZ: 28 },
            { type: 'ammo_shells', cellX: 5, cellZ: 12 },
            { type: 'health', cellX: 14, cellZ: 5 },
        ],
        trapRooms: [],
        ambient: { fogColor: 0x887766, fogNear: 12, fogFar: 45, skyColor: 0x6699CC },
        introText: "Le bateau te dépose sur la rive est de l'île. L'air empeste le soufre et la corruption.\n\nTu charges ton fusil à pompe. Il est temps de nettoyer cet endroit.",
    };
}

// ============================
// LEVEL 2: The Mansion (24×56) — Vertical
// Red key in east library, red locked door to north stairs
// 1 trap room in dining hall
// ============================
function buildLevel2() {
    const W = 24, H = 56;
    const grid = createGrid(W, H, 0);
    setBorders(grid, W, H, 2);

    // === ENTRANCE HALL (south) ===
    vWall(grid, 4, 46, 54, 2);
    vWall(grid, 19, 46, 54, 2);
    hWall(grid, 46, 4, 19, 2, 11);
    // Entrance columns
    grid[50][7] = 4; grid[50][16] = 4;
    grid[48][7] = 4; grid[48][16] = 4;

    // === CENTRAL CORRIDOR (y=30 to y=46) ===
    vWall(grid, 4, 30, 46, 2);
    vWall(grid, 19, 30, 46, 2);
    // Corridor pillars
    grid[40][7] = 4; grid[40][16] = 4;
    grid[36][7] = 4; grid[36][16] = 4;

    // === WEST WING: DINING ROOM (y=30 to y=42) ===
    room(grid, 1, 30, 10, 42, 2);
    // Connect to corridor
    doorGap(grid, 4, 36);
    // Table (pillars)
    grid[34][5] = 4; grid[34][7] = 4;
    grid[37][5] = 4; grid[37][7] = 4;
    // Trap room door at south of dining
    doorGap(grid, 5, 42);

    // === EAST WING: LIBRARY (y=30 to y=42) ===
    room(grid, 13, 30, 22, 42, 4);
    // Connect to corridor — gap in west wall (x=13)
    doorGap(grid, 13, 36);
    // Bookshelves (partial walls)
    grid[33][16] = 4; grid[33][20] = 4;
    grid[36][16] = 4;
    grid[39][16] = 4; grid[39][20] = 4;

    // === STAIRWAY HALL (y=20 to y=30) ===
    hWall(grid, 30, 5, 18, 2);
    // Gap for corridor to stairway: need a door here
    doorGap(grid, 11, 30);
    vWall(grid, 5, 20, 30, 2);
    vWall(grid, 18, 20, 30, 2);
    hWall(grid, 20, 5, 18, 2, 11);

    // Interior of stairway
    grid[24][8] = 4; grid[24][15] = 4;
    grid[27][8] = 4; grid[27][15] = 4;

    // === UPPER HALL (y=8 to y=20) ===
    room(grid, 3, 8, 20, 20, 3);
    // Connect to stairway
    doorGap(grid, 11, 20);
    // Red locked door here
    // Grand columns
    grid[12][7] = 4; grid[12][16] = 4;
    grid[16][7] = 4; grid[16][16] = 4;

    // === EXIT CHAMBER (y=2 to y=8) ===
    room(grid, 5, 2, 18, 8, 3);
    doorGap(grid, 11, 8);

    return {
        name: "The Mansion",
        subtitle: "Le Manoir des Horreurs",
        width: W, height: H,
        cellSize: CONST.CELL_SIZE,
        grid: grid,
        ceilingHeight: 5,
        playerSpawn: { cellX: 11, cellZ: 53, angle: 0 },
        exit: { cellX: 11, cellZ: 4 },
        doors: [
            { cellX: 11, cellZ: 46, orientation: 'ew' },      // Entrance to corridor
            { cellX: 4, cellZ: 36, orientation: 'ns' },       // Dining room door
            { cellX: 13, cellZ: 36, orientation: 'ns' },      // Library door
            { cellX: 11, cellZ: 30, orientation: 'ew' },      // Corridor to stairway
            lockedDoor(11, 20, 'ew', 'red_key'),              // Red locked door to upper hall
            { cellX: 11, cellZ: 8, orientation: 'ew' },       // Exit chamber door
        ],
        enemies: [
            { type: 'guard', cellX: 8, cellZ: 50 },
            { type: 'guard', cellX: 15, cellZ: 48 },
            { type: 'guard', cellX: 7, cellZ: 40 },
            { type: 'guard', cellX: 16, cellZ: 34 },
            { type: 'elite', cellX: 11, cellZ: 26 },
            { type: 'guard', cellX: 8, cellZ: 22 },
            { type: 'guard', cellX: 15, cellZ: 22 },
            { type: 'elite', cellX: 7, cellZ: 14 },
            { type: 'guard', cellX: 16, cellZ: 14 },
            { type: 'elite', cellX: 11, cellZ: 10 },
            { type: 'guard', cellX: 8, cellZ: 5 },
            { type: 'guard', cellX: 14, cellZ: 5 },
        ],
        npcs: [
            { id: 'informant', cellX: 20, cellZ: 38, dialogueKey: 'mansion_informant' },
        ],
        pickups: [
            { type: 'ammo_shells', cellX: 7, cellZ: 52 },
            { type: 'health', cellX: 16, cellZ: 44 },
            { type: 'red_key', cellX: 18, cellZ: 32 },   // Red key in library!
            { type: 'ammo_shells', cellX: 3, cellZ: 36 },
            { type: 'health', cellX: 9, cellZ: 24 },
            { type: 'ammo_shells', cellX: 14, cellZ: 24 },
            { type: 'ammo_shells', cellX: 11, cellZ: 16 },
            { type: 'health', cellX: 11, cellZ: 5 },
        ],
        trapRooms: [
            trapRoomDef('dining_trap',
                { x1: 2, z1: 31, x2: 9, z2: 41 },
                [{ cellX: 4, cellZ: 36 }],
                [
                    { type: 'guard', cellX: 3, cellZ: 32 },
                    { type: 'guard', cellX: 8, cellZ: 32 },
                    { type: 'guard', cellX: 3, cellZ: 40 },
                    { type: 'guard', cellX: 8, cellZ: 40 },
                ]
            ),
        ],
        ambient: { fogColor: 0x332222, fogNear: 8, fogFar: 35, skyColor: 0x221111 },
        introText: "Le manoir se dresse devant toi, opulent et sinistre.\n\nDes cris étouffés viennent de l'intérieur. Ces monstres vont payer.",
    };
}

// ============================
// LEVEL 3: Underground Tunnels (18×60) — Vertical
// Carved tunnels. Blue key in prison (east). Blue door in main tunnel.
// 2 trap rooms: central cavern + prison
// ============================
function buildLevel3() {
    const W = 18, H = 60;
    const grid = createGrid(W, H, 1);  // ALL FILLED — carve tunnels
    setBorders(grid, W, H, 3);

    // === ENTRANCE SHAFT (south) ===
    fillRect(grid, 7, 52, 10, 58, 0);

    // === SOUTH TUNNEL going north ===
    fillRect(grid, 7, 44, 10, 52, 0);

    // === FIRST BRANCH WEST ===
    fillRect(grid, 2, 44, 7, 46, 0);
    fillRect(grid, 2, 40, 4, 44, 0);   // small west chamber

    // === CONTINUING NORTH — main tunnel ===
    fillRect(grid, 7, 36, 10, 44, 0);

    // === EAST BRANCH to prison ===
    fillRect(grid, 10, 38, 16, 40, 0); // horizontal east
    fillRect(grid, 13, 34, 16, 38, 0); // prison chamber
    // Prison cells (partial walls)
    grid[35][14] = 3;
    grid[37][14] = 3;

    // === CENTRAL CAVERN ===
    fillRect(grid, 3, 26, 14, 34, 0);
    // Connect from south tunnel
    fillRect(grid, 7, 34, 10, 36, 0);
    // Stalactites/pillars in cavern
    grid[28][6] = 3; grid[28][11] = 3;
    grid[31][5] = 3; grid[31][12] = 3;

    // === TRAP ROOM DOOR at cavern south entrance ===
    // Door at y=34 connecting tunnel to cavern

    // === WEST ALCOVE off cavern ===
    fillRect(grid, 1, 28, 3, 30, 0);

    // === NARROW NORTH TUNNEL ===
    fillRect(grid, 7, 18, 10, 26, 0);

    // === BLUE LOCKED DOOR position at y=18 ===

    // === NORTH CHAMBERS ===
    fillRect(grid, 4, 10, 13, 18, 0);
    // Internal pillars
    grid[13][7] = 3; grid[13][10] = 3;

    // === EXIT SHAFT ===
    fillRect(grid, 7, 2, 10, 10, 0);

    // Connect everything smoothly
    fillRect(grid, 7, 10, 10, 12, 0);

    return {
        name: "Underground Tunnels",
        subtitle: "Les Souterrains de l'Île",
        width: W, height: H,
        cellSize: CONST.CELL_SIZE,
        grid: grid,
        ceilingHeight: 3.5,
        playerSpawn: { cellX: 8, cellZ: 57, angle: 0 },
        exit: { cellX: 8, cellZ: 3 },
        doors: [
            { cellX: 8, cellZ: 44, orientation: 'ew' },       // South tunnel door
            { cellX: 8, cellZ: 34, orientation: 'ew' },       // Cavern entrance
            { cellX: 10, cellZ: 39, orientation: 'ns' },      // East branch to prison
            lockedDoor(8, 18, 'ew', 'blue_key'),              // Blue locked door north
            { cellX: 8, cellZ: 10, orientation: 'ew' },       // North chamber door
        ],
        enemies: [
            { type: 'cultist', cellX: 9, cellZ: 50 },
            { type: 'cultist', cellX: 8, cellZ: 46 },
            { type: 'cultist', cellX: 3, cellZ: 42 },
            { type: 'cultist', cellX: 9, cellZ: 40 },
            { type: 'cultist', cellX: 14, cellZ: 36 },
            { type: 'guard', cellX: 6, cellZ: 30 },
            { type: 'cultist', cellX: 12, cellZ: 28 },
            { type: 'cultist', cellX: 8, cellZ: 22 },
            { type: 'guard', cellX: 9, cellZ: 20 },
            { type: 'cultist', cellX: 6, cellZ: 14 },
            { type: 'guard', cellX: 11, cellZ: 14 },
            { type: 'cultist', cellX: 8, cellZ: 8 },
            { type: 'guard', cellX: 9, cellZ: 4 },
            { type: 'cultist', cellX: 7, cellZ: 6 },
        ],
        npcs: [
            { id: 'prisoner', cellX: 15, cellZ: 35, dialogueKey: 'tunnel_prisoner' },
        ],
        pickups: [
            { type: 'ammo_shells', cellX: 9, cellZ: 52 },
            { type: 'health', cellX: 3, cellZ: 43 },
            { type: 'blue_key', cellX: 15, cellZ: 36 },   // Blue key in prison!
            { type: 'ammo_shells', cellX: 2, cellZ: 29 },
            { type: 'health', cellX: 13, cellZ: 30 },
            { type: 'ammo_shells', cellX: 8, cellZ: 24 },
            { type: 'health', cellX: 7, cellZ: 12 },
            { type: 'ammo_shells', cellX: 10, cellZ: 5 },
        ],
        trapRooms: [
            trapRoomDef('cavern_trap',
                { x1: 4, z1: 27, x2: 13, z2: 33 },
                [{ cellX: 8, cellZ: 34 }],
                [
                    { type: 'cultist', cellX: 5, cellZ: 27 },
                    { type: 'cultist', cellX: 12, cellZ: 27 },
                    { type: 'guard', cellX: 8, cellZ: 33 },
                ]
            ),
            trapRoomDef('prison_trap',
                { x1: 13, z1: 34, x2: 16, z2: 38 },
                [{ cellX: 10, cellZ: 39 }],
                [
                    { type: 'cultist', cellX: 15, cellZ: 35 },
                    { type: 'cultist', cellX: 15, cellZ: 37 },
                    { type: 'guard', cellX: 13, cellZ: 36 },
                ]
            ),
        ],
        ambient: { fogColor: 0x111111, fogNear: 4, fogFar: 20, skyColor: 0x050505 },
        introText: "Tu descends dans les entrailles de l'île. L'obscurité est presque totale.\n\nDes murmures résonnent dans les tunnels. Ils savent que tu es là.",
    };
}

// ============================
// LEVEL 4: Ritual Chamber (24×52) — Vertical
// Long entrance south. Gold key in side alcove.
// 1 trap room (antichambre). Gold door to boss arena. Exit = null.
// ============================
function buildLevel4() {
    const W = 24, H = 52;
    const grid = createGrid(W, H, 0);
    setBorders(grid, W, H, 5);

    // === LONG ENTRANCE CORRIDOR (south) ===
    vWall(grid, 8, 38, 50, 5);
    vWall(grid, 15, 38, 50, 5);
    // Corridor pillars
    grid[44][10] = 4; grid[44][13] = 4;
    grid[40][10] = 4; grid[40][13] = 4;

    // === ANTECHAMBER — TRAP ROOM (y=26 to y=38) ===
    room(grid, 3, 26, 20, 38, 5);
    // Pillars in antechamber
    grid[30][6] = 4; grid[30][17] = 4;
    grid[34][6] = 4; grid[34][17] = 4;
    // Antechamber entrance from corridor (south wall)
    doorGap(grid, 11, 38);
    // North exit of antechamber (to boss door)
    doorGap(grid, 11, 26);

    // === WEST ALCOVE with gold key (carved AFTER antechamber) ===
    fillRect(grid, 2, 36, 7, 42, 0);
    doorGap(grid, 8, 39);  // Connect to corridor
    grid[40][4] = 4; grid[40][6] = 4;  // Decorative pillars (not on y=38 wall anymore)

    // === EAST ALCOVE (ammo/health stash, carved AFTER antechamber) ===
    fillRect(grid, 16, 36, 21, 42, 0);
    doorGap(grid, 15, 39);
    grid[40][18] = 4; grid[40][20] = 4;

    // === GOLD LOCKED DOOR to boss arena ===
    // At y=26 (north wall of antechamber)

    // === BOSS ARENA (y=4 to y=26) ===
    room(grid, 2, 4, 21, 26, 5);
    doorGap(grid, 11, 26);
    // Central altar pillars
    grid[12][9] = 4; grid[12][14] = 4;
    grid[16][9] = 4; grid[16][14] = 4;
    // Corner pillars
    grid[8][5] = 4;  grid[8][18] = 4;
    grid[22][5] = 4; grid[22][18] = 4;
    // Mid pillars
    grid[8][10] = 4; grid[8][13] = 4;
    grid[22][10] = 4; grid[22][13] = 4;

    // === SIDE ALCOVES in arena ===
    fillRect(grid, 1, 10, 2, 14, 0);
    doorGap(grid, 2, 12);
    fillRect(grid, 21, 10, 22, 14, 0);
    doorGap(grid, 21, 12);
    fillRect(grid, 1, 18, 2, 22, 0);
    doorGap(grid, 2, 20);
    fillRect(grid, 21, 18, 22, 22, 0);
    doorGap(grid, 21, 20);

    return {
        name: "Ritual Chamber",
        subtitle: "La Chambre du Grand Maître",
        width: W, height: H,
        cellSize: CONST.CELL_SIZE,
        grid: grid,
        ceilingHeight: 6,
        playerSpawn: { cellX: 11, cellZ: 49, angle: 0 },
        exit: null,  // No exit — boss must die
        doors: [
            { cellX: 11, cellZ: 38, orientation: 'ew' },       // Antechamber entrance
            { cellX: 8, cellZ: 39, orientation: 'ns' },        // West alcove
            { cellX: 15, cellZ: 39, orientation: 'ns' },       // East alcove
            lockedDoor(11, 26, 'ew', 'gold_key'),              // Gold locked door to boss
        ],
        enemies: [
            { type: 'boss', cellX: 11, cellZ: 14 },
            { type: 'cultist', cellX: 6, cellZ: 8 },
            { type: 'cultist', cellX: 17, cellZ: 8 },
            { type: 'elite', cellX: 6, cellZ: 20 },
            { type: 'elite', cellX: 17, cellZ: 20 },
        ],
        npcs: [],
        pickups: [
            { type: 'ammo_shells', cellX: 10, cellZ: 46 },
            { type: 'gold_key', cellX: 4, cellZ: 39 },    // Gold key in west alcove!
            { type: 'ammo_shells', cellX: 19, cellZ: 39 },
            { type: 'health', cellX: 6, cellZ: 32 },
            { type: 'ammo_shells', cellX: 17, cellZ: 32 },
            { type: 'health', cellX: 1, cellZ: 12 },
            { type: 'ammo_shells', cellX: 22, cellZ: 12 },
            { type: 'health', cellX: 11, cellZ: 22 },
        ],
        trapRooms: [
            trapRoomDef('antechamber_trap',
                { x1: 4, z1: 27, x2: 19, z2: 37 },
                [{ cellX: 11, cellZ: 38 }, { cellX: 11, cellZ: 26 }],
                [
                    { type: 'elite', cellX: 5, cellZ: 28 },
                    { type: 'elite', cellX: 18, cellZ: 28 },
                    { type: 'guard', cellX: 5, cellZ: 36 },
                    { type: 'guard', cellX: 18, cellZ: 36 },
                ]
            ),
        ],
        ambient: { fogColor: 0x220000, fogNear: 6, fogFar: 30, skyColor: 0x110000 },
        introText: "La chambre rituelle. L'air vibre d'énergie maléfique.\n\nLe Grand Maître t'attend au centre. C'est l'heure du jugement final.",
    };
}

const LEVELS_DATA = [
    buildLevel1(),
    buildLevel2(),
    buildLevel3(),
    buildLevel4(),
];
