// ============================================================
// ENEMIES DATA — Registry of enemy types with stats & colors
// ============================================================
const ENEMIES_DATA = {
    cultist: {
        name: 'Cultist',
        hp: 30,
        speed: 6,
        damage: 10,
        attackRange: 2,
        alertRange: 16,
        attackCooldown: 0.8,
        attackType: 'melee',
        spriteColor: 0x220022,    // dark purple/black robe
        accentColor: 0xFF0000,    // red ritual markings
        width: 1.0,
        height: 1.8,
        deathSound: 'enemyDeath',
        alertSound: 'enemyAlert',
        score: 100,
    },
    guard: {
        name: 'Guard',
        hp: 60,
        speed: 4,
        damage: 8,
        attackRange: 30,
        alertRange: 22,
        attackCooldown: 1.2,
        attackType: 'hitscan',
        spriteColor: 0x333333,    // dark suit
        accentColor: 0xFFFFFF,    // white shirt
        width: 1.0,
        height: 1.9,
        deathSound: 'enemyDeath',
        alertSound: 'enemyAlert',
        score: 200,
    },
    elite: {
        name: 'Elite',
        hp: 120,
        speed: 3,
        damage: 15,
        attackRange: 25,
        alertRange: 24,
        attackCooldown: 1.8,
        attackType: 'projectile',
        spriteColor: 0xAA8800,    // golden suit
        accentColor: 0xFF4400,    // orange energy
        width: 1.2,
        height: 2.0,
        deathSound: 'enemyDeath',
        alertSound: 'enemyAlert',
        score: 500,
    },
    boss: {
        name: 'Grand Master',
        hp: 500,
        speed: 3,
        damage: 20,
        attackRange: 35,
        alertRange: 50,
        attackCooldown: 1.0,
        attackType: 'multi',
        spriteColor: 0x880000,    // crimson robes
        accentColor: 0xFFDD00,    // golden ornaments
        width: 1.8,
        height: 2.5,
        deathSound: 'bossDeath',
        alertSound: 'bossAlert',
        score: 5000,
        phases: [
            { hpThreshold: 1.0, speed: 3, attackCooldown: 1.2, attackType: 'projectile' },
            { hpThreshold: 0.6, speed: 4, attackCooldown: 0.8, attackType: 'projectile', spawnsMinions: true },
            { hpThreshold: 0.3, speed: 5, attackCooldown: 0.5, attackType: 'projectile', spawnsMinions: true, enraged: true },
        ],
    }
};
