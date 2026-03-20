// ============================================================
// ENEMY — State machine: IDLE→ALERT→CHASE→ATTACK→PAIN→DYING→DEAD
// ============================================================
class Enemy extends Entity {
    constructor(type, cellX, cellZ, cellSize, assets, scene) {
        const data = ENEMIES_DATA[type];
        const x = (cellX + 0.5) * cellSize;
        const z = (cellZ + 0.5) * cellSize;
        super(x, z, data.hp);

        this.type = type;
        this.data = data;
        this.cellSize = cellSize;
        this.speed = data.speed;
        this.damage = data.damage;
        this.attackRange = data.attackRange;
        this.alertRange = data.alertRange;
        this.attackCooldown = data.attackCooldown;
        this.attackType = data.attackType;
        this.radius = data.width * 0.4;
        this.height = data.height;
        this.score = data.score;

        // State machine
        this.state = 'idle';
        this.stateTimer = 0;
        this.attackTimer = 0;
        this.painTimer = 0;
        this.dyingTimer = 0;
        this.alertSoundPlayed = false;

        // Billboard: idle(0), attack(1), pain(2), dead(3)
        const normalCanvas = assets.generateEnemySprite(type);
        const attackCanvas = assets.generateEnemyWalkSprite(type); // attack/alt pose
        const painCanvas = assets.generateEnemyPainSprite(type);
        const deadCanvas = assets.generateEnemyDeadSprite(type);

        this.billboard = new Billboard(
            scene,
            [normalCanvas, attackCanvas, painCanvas, deadCanvas],
            data.width,
            data.height
        );
        this.billboard.setPosition(x, data.height / 2, z);
        this.walkBob = 0;        // bob timer for walk animation
        this.baseY = data.height / 2;  // base Y position
    }

    update(dt, playerX, playerZ, physics, onAttack, soundManager) {
        if (this.state === 'dead') return;

        const distToPlayer = this.distanceTo(playerX, playerZ);
        this.attackTimer -= dt;

        switch (this.state) {
            case 'idle':
                if (distToPlayer < this.alertRange) {
                    if (physics.hasLineOfSight(this.x, this.z, playerX, playerZ)) {
                        this.state = 'alert';
                        this.stateTimer = 0.5;
                        if (!this.alertSoundPlayed && soundManager) {
                            soundManager.play('enemyAlert');
                            this.alertSoundPlayed = true;
                        }
                    }
                }
                break;

            case 'alert':
                this.stateTimer -= dt;
                if (this.stateTimer <= 0) {
                    this.state = 'chase';
                }
                break;

            case 'chase':
                this._moveToward(playerX, playerZ, dt, physics);
                // Walk bob animation (Y oscillation like Doom)
                this.walkBob += dt * 8;
                this.billboard.setFrame(0); // idle frame while moving
                if (distToPlayer <= this.attackRange) {
                    if (physics.hasLineOfSight(this.x, this.z, playerX, playerZ)) {
                        this.state = 'attack';
                    }
                }
                if (distToPlayer > this.alertRange * 1.5) {
                    this.state = 'idle';
                    this.alertSoundPlayed = false;
                }
                break;

            case 'attack':
                // Show attack frame briefly when firing, else idle
                if (this.attackTimer > this.attackCooldown - 0.3) {
                    this.billboard.setFrame(1); // attack pose
                } else {
                    this.billboard.setFrame(0);
                }
                if (this.attackTimer <= 0) {
                    if (distToPlayer <= this.attackRange &&
                        physics.hasLineOfSight(this.x, this.z, playerX, playerZ)) {
                        if (onAttack) onAttack(this);
                        this.attackTimer = this.attackCooldown;
                        this.billboard.setFrame(1); // show attack frame
                    }
                }
                if (distToPlayer > this.attackRange) {
                    this.state = 'chase';
                    this.billboard.setFrame(0);
                }
                break;

            case 'pain':
                this.painTimer -= dt;
                this.billboard.setFrame(2); // pain frame
                if (this.painTimer <= 0) {
                    this.billboard.setFrame(0);
                    this.state = 'chase';
                }
                break;

            case 'dying':
                this.dyingTimer -= dt;
                const fadeProgress = 1 - (this.dyingTimer / CONST.ENEMY_DEATH_FADE);

                if (fadeProgress > 0.3 && this.billboard.currentFrame !== 3) {
                    this.billboard.setFrame(3); // death frame
                    this.billboard.setScale(this.data.width * 1.5, this.data.height * 0.4);
                    this.billboard.setPosition(this.x, 0.2, this.z);
                }

                this.billboard.setOpacity(Math.max(0, 1 - fadeProgress));

                if (this.dyingTimer <= 0) {
                    this.state = 'dead';
                    this.billboard.setVisible(false);
                }
                break;
        }

        // Update billboard position with walk bob
        if (this.state !== 'dying' && this.state !== 'dead') {
            let bobY = 0;
            if (this.state === 'chase' || this.state === 'attack') {
                bobY = Math.abs(Math.sin(this.walkBob)) * 0.12;
            }
            this.billboard.setPosition(this.x, this.baseY + bobY, this.z);
        }
    }

    _moveToward(targetX, targetZ, dt, physics) {
        const angle = this.angleTo(targetX, targetZ);
        const dx = Math.sin(angle) * this.speed * dt;
        const dz = Math.cos(angle) * this.speed * dt;
        const newPos = physics.moveWithCollision(this.x, this.z, dx, dz, this.radius);
        this.x = newPos.x;
        this.z = newPos.z;
    }

    takeDamage(amount) {
        if (this.state === 'dead' || this.state === 'dying') return;
        this.hp -= amount;

        if (this.hp <= 0) {
            this.hp = 0;
            this.die();
        } else {
            this.state = 'pain';
            this.painTimer = CONST.ENEMY_PAIN_DURATION;
        }
    }

    die() {
        this.state = 'dying';
        this.dyingTimer = CONST.ENEMY_DEATH_FADE;
        this.active = false;
    }

    isAlive() {
        return this.state !== 'dead' && this.state !== 'dying';
    }

    destroy(scene) {
        this.billboard.destroy(scene);
    }
}
