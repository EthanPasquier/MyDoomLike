// ============================================================
// CONSTANTS — All game tuning values in one place
// ============================================================
const CONST = {
    // Renderer
    RENDER_WIDTH: 640,
    RENDER_HEIGHT: 480,
    FOV: 75,
    NEAR: 0.1,
    FAR: 100,

    // World
    CELL_SIZE: 4,
    WALL_HEIGHT: 4,
    CEILING_HEIGHT: 4,

    // Player
    PLAYER_HEIGHT: 1.6,
    PLAYER_RADIUS: 0.4,
    PLAYER_SPEED: 8,
    PLAYER_SPRINT_MULT: 1.5,
    PLAYER_JUMP_FORCE: 6,
    PLAYER_GRAVITY: -18,
    PLAYER_MAX_HP: 100,
    MOUSE_SENSITIVITY: 0.002,
    HEAD_BOB_SPEED: 12,
    HEAD_BOB_AMOUNT: 0.06,

    // Shotgun
    SHOTGUN_PELLETS: 7,
    SHOTGUN_SPREAD: 0.08,
    SHOTGUN_RANGE: 30,
    SHOTGUN_DAMAGE: 15,
    SHOTGUN_PUMP_TIME: 0.6,
    SHOTGUN_MAX_AMMO: 50,
    SHOTGUN_START_AMMO: 24,
    SHOTGUN_MAG: 8,

    // Fists
    FIST_DAMAGE: 20,
    FIST_RANGE: 2.5,
    FIST_COOLDOWN: 0.35,

    // Enemy general
    ENEMY_ALERT_RANGE: 20,
    ENEMY_PAIN_DURATION: 0.3,
    ENEMY_DEATH_FADE: 1.5,
    ENEMY_ATTACK_COOLDOWN: 1.2,

    // Projectile
    PROJECTILE_SPEED: 12,
    PROJECTILE_DAMAGE: 15,
    PROJECTILE_RADIUS: 0.5,

    // Pickups
    PICKUP_HEALTH_AMOUNT: 25,
    PICKUP_AMMO_AMOUNT: 8,
    PICKUP_BOB_SPEED: 3,
    PICKUP_BOB_HEIGHT: 0.2,
    PICKUP_RADIUS: 1.0,

    // Door
    DOOR_SPEED: 3,
    DOOR_OPEN_TIME: 4,
    DOOR_USE_RANGE: 3,

    // Gore
    GORE_PARTICLE_COUNT: 20,
    GORE_PARTICLE_SPEED: 8,
    GORE_LIFETIME: 2,

    // UI
    HUD_FONT: '"Courier New", monospace',

    // Colors
    COLOR_BLOOD: 0xAA0000,
    COLOR_MUZZLE_FLASH: 0xFFAA00,
    COLOR_HEALTH_BAR: '#00FF00',
    COLOR_HEALTH_LOW: '#FF0000',
    COLOR_AMMO: '#FFAA00',
    COLOR_HUD_BG: 'rgba(0,0,0,0.6)',

    // Game states
    STATE_MENU: 'MENU',
    STATE_INTRO: 'INTRO',
    STATE_PLAYING: 'PLAYING',
    STATE_PAUSED: 'PAUSED',
    STATE_DIALOGUE: 'DIALOGUE',
    STATE_LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    STATE_GAMEOVER: 'GAMEOVER',
    STATE_VICTORY: 'VICTORY',

    // Keys
    KEY_TYPES: ['red_key', 'blue_key', 'gold_key'],
    KEY_COLORS: { red_key: '#FF2222', blue_key: '#2266FF', gold_key: '#FFD700' },
    TRAP_LOCK_DELAY: 0.5,
    TRAP_CHECK_INTERVAL: 0.5,

    // Minimap
    MINIMAP_SIZE: 160,
    MINIMAP_SCALE: 4,
    MINIMAP_PLAYER_COLOR: '#00FF00',
    MINIMAP_ENEMY_COLOR: '#FF0000',
    MINIMAP_WALL_COLOR: '#666666',
    MINIMAP_BG_COLOR: 'rgba(0,0,0,0.5)',
};
