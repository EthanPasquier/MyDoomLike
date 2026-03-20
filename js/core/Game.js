// ============================================================
// GAME — Master controller: states, RAF loop, orchestration
// ============================================================
class Game {
    constructor() {
        this.state = CONST.STATE_MENU;
        this.currentLevel = 0;
        this.levelTime = 0;
        this.totalTime = 0;
        this.totalKills = 0;
        this.totalShots = 0;
        this.totalHits = 0;
        this.levelsCompleted = 0;
        this.lastTime = 0;
        this.footstepTimer = 0;

        // Core
        this.renderer = new Renderer();
        this.input = new Input();
        this.physics = new Physics();
        this.assets = new AssetGenerator();
        this.soundManager = new SoundManager();

        // FPS
        this.fpsCamera = new FPSCamera();
        this.raycaster = new Raycaster(this.physics);
        this.weaponSprite = new WeaponSprite(null); // set after renderer init

        // Systems
        this.particleSystem = null;
        this.goreSystem = null;
        this.projectileManager = null;
        this.enemyManager = null;
        this.dialogueSystem = new DialogueSystem();
        this.minimap = new Minimap();

        // World
        this.levelLoader = null;
        this.playerController = null;
        this.weaponManager = null;

        // UI
        this.hud = new HUD();
        this.damageFlash = new DamageFlash();
        this.mainMenu = new MainMenu();
        this.pauseMenu = new PauseMenu();
        this.introScreen = new IntroScreen();
        this.levelComplete = new LevelComplete();
        this.gameOverScreen = new GameOverScreen();
        this.victoryScreen = new VictoryScreen();
    }

    async init() {
        // Init core
        this.renderer.init();
        this.input.init();
        this.assets.init();
        await this.assets.preloadImages();
        this.soundManager.init();

        // Weapon sprite needs weapon scene
        this.weaponSprite = new WeaponSprite(this.renderer.weaponScene);

        // Systems
        this.particleSystem = new ParticleSystem(this.renderer.scene);
        this.goreSystem = new GoreSystem(this.renderer.scene, this.particleSystem);
        this.projectileManager = new ProjectileManager(this.renderer.scene, this.physics);

        // FPS
        this.playerController = new FPSController(this.fpsCamera, this.physics);
        this.weaponManager = new WeaponManager(this.raycaster, this.weaponSprite, this.assets);

        // World
        this.levelLoader = new LevelLoader(this.renderer, this.physics, this.assets);

        // Enemy manager
        this.enemyManager = new EnemyManager(
            this.renderer.scene, this.physics, this.assets,
            this.soundManager, this.goreSystem, this.projectileManager
        );

        // UI
        this.hud.init();
        this.damageFlash.init();
        this.dialogueSystem.init();
        this.minimap.init();
        this.mainMenu.init(() => this.startGame());
        this.pauseMenu.init(
            () => this.resumeGame(),
            () => this.quitToMenu()
        );
        this.introScreen.init();
        this.levelComplete.init();
        this.gameOverScreen.init();
        this.victoryScreen.init();

        // Show menu
        this.state = CONST.STATE_MENU;
        this.hud.hide();
        this.minimap.hide();

        // Start loop
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    loop(time) {
        requestAnimationFrame((t) => this.loop(t));

        const dt = Math.min((time - this.lastTime) / 1000, 0.05); // Cap dt
        this.lastTime = time;

        this.input.update();

        switch (this.state) {
            case CONST.STATE_MENU:
                break;

            case CONST.STATE_INTRO:
                break;

            case CONST.STATE_PLAYING:
                this._updatePlaying(dt);
                break;

            case CONST.STATE_PAUSED:
                break;

            case CONST.STATE_DIALOGUE:
                this.dialogueSystem.update(dt, this.input);
                this.dialogueSystem.handleChoiceInput(this.input);
                // Still render
                this.renderer.render(this.fpsCamera.camera);
                break;

            case CONST.STATE_LEVEL_COMPLETE:
            case CONST.STATE_GAMEOVER:
            case CONST.STATE_VICTORY:
                break;
        }

        this.input.postUpdate();
    }

    _updatePlaying(dt) {
        // Pause check
        if (this.input.isKeyPressed('escape')) {
            this.pauseGame();
            return;
        }

        // Player
        this.playerController.update(dt, this.input);
        this.levelTime += dt;

        const pPos = this.playerController.getPosition();

        // Interaction check (E key)
        if (this.input.isKeyPressed('e')) {
            // Try door
            const doorResult = this.levelLoader.tryUseDoor(pPos.x, pPos.z, this.playerController);
            if (doorResult) {
                if (doorResult.blocked) {
                    const keyNames = { red_key: 'rouge', blue_key: 'bleue', gold_key: 'dorée' };
                    const keyName = keyNames[doorResult.keyType] || doorResult.keyType;
                    this.hud.showMessage(`Vous avez besoin de la clé ${keyName}`);
                } else {
                    this.soundManager.play('doorOpen');
                }
            }

            // Try NPC
            const npc = this.enemyManager.getInteractableNPC(pPos.x, pPos.z, this.fpsCamera.yaw);
            if (npc && !this.dialogueSystem.isActive()) {
                this.state = CONST.STATE_DIALOGUE;
                this.dialogueSystem.start(npc.dialogueKey, () => {
                    this.state = CONST.STATE_PLAYING;
                    this.input.requestPointerLock(this.renderer.getDomElement());
                });
                this.input.exitPointerLock();
                return;
            }
        }

        // NPC prompt display
        const nearNPC = this.enemyManager.getInteractableNPC(pPos.x, pPos.z, this.fpsCamera.yaw);
        if (nearNPC) {
            this.hud.showInteractPrompt(`[E] Parler à ${DIALOGUES_DATA[nearNPC.dialogueKey]?.name || 'PNJ'}`);
        } else {
            // Also show door prompt
            let nearDoor = false;
            for (const door of this.levelLoader.doors) {
                const dx = (door.cellX + 0.5) * CONST.CELL_SIZE;
                const dz = (door.cellZ + 0.5) * CONST.CELL_SIZE;
                if (MathUtils.distance2D(pPos.x, pPos.z, dx, dz) < CONST.DOOR_USE_RANGE && door.state === 'closed') {
                    if (door.locked) {
                        const keyNames = { red_key: 'rouge', blue_key: 'bleue', gold_key: 'dorée' };
                        const keyName = keyNames[door.keyType] || '';
                        this.hud.showInteractPrompt(`[E] Porte verrouillée (clé ${keyName})`);
                    } else {
                        this.hud.showInteractPrompt('[E] Ouvrir');
                    }
                    nearDoor = true;
                    break;
                }
            }
            if (!nearDoor) {
                this.hud.hideInteractPrompt();
            }
        }

        // Shooting
        if (this.input.mouseDown && this.weaponManager.canFire()) {
            const hits = this.weaponManager.fire(
                pPos.x, CONST.PLAYER_HEIGHT + pPos.y,
                pPos.z, this.fpsCamera.yaw, this.fpsCamera.pitch,
                (x, z, y, dist) => this.enemyManager.checkHit(x, z, y, dist)
            );

            if (hits) {
                // Camera recoil
                this.fpsCamera.addRecoil(0.03);

                // Sound
                if (this.weaponManager.currentSlot === 1) {
                    this.soundManager.play('shotgun');
                    this.soundManager.play('shotgunPump');
                } else {
                    this.soundManager.play('fistSwing');
                }

                // Muzzle flash particles
                const fwd = this.fpsCamera.getForwardXZ();
                this.goreSystem.muzzleFlash(pPos.x, CONST.PLAYER_HEIGHT + pPos.y - 0.2, pPos.z, fwd.x, fwd.z);

                // Process hits
                for (const hit of hits) {
                    if (hit.entity) {
                        const dmg = this.weaponManager.currentSlot === 1
                            ? CONST.SHOTGUN_DAMAGE
                            : CONST.FIST_DAMAGE;
                        this.enemyManager.damageEnemy(hit.entity, dmg);

                        if (this.weaponManager.currentSlot === 2) {
                            this.soundManager.play('fistHit');
                        }
                    } else if (hit.hit && hit.point) {
                        // Wall hit
                        this.goreSystem.wallHit(hit.point.x, CONST.PLAYER_HEIGHT, hit.point.z);
                    }
                }
            }
        }

        // F key — show third hand sprite
        if (this.input.isKeyDown('f') && this.weaponManager.currentWeapon.altTimer <= 0) {
            this.weaponManager.currentWeapon.altTimer = 1.0;
            this.weaponSprite.setFrame('alt');
        }

        // Update weapon
        this.weaponManager.update(dt, this.input, this.playerController.isMoving);
        this.weaponSprite.update(dt, this.playerController.isMoving);

        // Enemies
        this.enemyManager.update(dt, pPos.x, pPos.z, this.playerController);

        // Projectiles
        this.projectileManager.update(
            dt, pPos.x, CONST.PLAYER_HEIGHT + pPos.y, pPos.z,
            CONST.PLAYER_RADIUS,
            (damage) => {
                this.playerController.takeDamage(damage);
                this.damageFlash.flash();
                this.soundManager.play('playerHit');
            }
        );

        // Update tracers
        this.projectileManager.updateTracers(dt);

        // Level (doors, pickups, trap rooms)
        const pCell = this.playerController.getCellPosition();
        this.levelLoader.update(dt, pCell.cellX, pCell.cellZ);
        this.levelLoader.checkPickups(this.playerController, this.weaponManager);

        // Particles
        this.particleSystem.update(dt);

        // Footsteps
        if (this.playerController.isMoving && this.playerController.onGround) {
            this.footstepTimer -= dt;
            if (this.footstepTimer <= 0) {
                this.soundManager.play('footstep');
                this.footstepTimer = 0.4;
            }
        }

        // Check player damage flash
        if (this.playerController.hp < this._lastHp) {
            this.damageFlash.flash();
        }
        this._lastHp = this.playerController.hp;

        // Check death
        if (this.playerController.isDead) {
            this.gameOver();
            return;
        }

        // Check exit
        if (this.levelLoader.checkExit(pPos.x, pPos.z)) {
            this.levelCompleted();
            return;
        }

        // Check boss death (level 4)
        if (this.currentLevel === 3 && this.enemyManager.bossDefeated) {
            this.victory();
            return;
        }

        // Update HUD
        this.hud.update(
            this.playerController.hp,
            CONST.PLAYER_MAX_HP,
            this.weaponManager.getAmmoDisplay(),
            this.weaponManager.getCurrentWeaponName(),
            this.enemyManager.killCount,
            this.enemyManager.totalEnemies
        );
        this.hud.updateKeys(this.playerController.keys);
        this.hud.updateMessage(dt);
        this.damageFlash.update(dt, this.playerController.hp, CONST.PLAYER_MAX_HP);

        // Minimap
        this.minimap.update(
            pPos.x, pPos.z, this.fpsCamera.yaw,
            CONST.CELL_SIZE, this.enemyManager.enemies
        );

        // Render
        this.renderer.render(this.fpsCamera.camera);
    }

    startGame() {
        this.currentLevel = 0;
        this.totalTime = 0;
        this.totalKills = 0;
        this.totalShots = 0;
        this.totalHits = 0;
        this.levelsCompleted = 0;
        this.soundManager.resume();
        this._loadLevel(0);
    }

    _loadLevel(index) {
        this.currentLevel = index;
        const levelData = LEVELS_DATA[index];

        // Clean up previous
        this.enemyManager.destroy();
        this.projectileManager.clear();
        this.particleSystem.clear();

        // Load level geometry
        this.levelLoader.load(levelData);

        // Re-assign scene references (scene was cleared)
        this.particleSystem = new ParticleSystem(this.renderer.scene);
        this.goreSystem = new GoreSystem(this.renderer.scene, this.particleSystem);
        this.projectileManager = new ProjectileManager(this.renderer.scene, this.physics);
        this.enemyManager = new EnemyManager(
            this.renderer.scene, this.physics, this.assets,
            this.soundManager, this.goreSystem, this.projectileManager
        );

        // Spawn enemies + NPCs
        this.enemyManager.spawnEnemies(levelData);

        // Wire up trap rooms with enemy manager
        this.levelLoader.setEnemyManager(this.enemyManager);
        for (const trap of this.levelLoader.trapRooms) {
            trap.setEnemyManager(this.enemyManager);
        }

        // Player
        this.playerController.init(
            levelData.playerSpawn.cellX,
            levelData.playerSpawn.cellZ,
            levelData.playerSpawn.angle
        );

        // Weapons
        this.weaponSprite = new WeaponSprite(this.renderer.weaponScene);
        this.weaponManager = new WeaponManager(this.raycaster, this.weaponSprite, this.assets);
        this.weaponManager.init();

        // Minimap
        this.minimap.setLevel(levelData.grid, levelData.width, levelData.height);
        this.minimap.setDoors(this.levelLoader.doors);

        // Level timer
        this.levelTime = 0;
        this._lastHp = CONST.PLAYER_MAX_HP;

        // Show intro
        this.state = CONST.STATE_INTRO;
        this.hud.hide();
        this.minimap.hide();
        this.introScreen.show(levelData, () => {
            this.state = CONST.STATE_PLAYING;
            this.hud.show();
            this.minimap.show();
            this.input.requestPointerLock(this.renderer.getDomElement());
        });
    }

    pauseGame() {
        this.state = CONST.STATE_PAUSED;
        this.pauseMenu.show();
        this.input.exitPointerLock();
    }

    resumeGame() {
        this.state = CONST.STATE_PLAYING;
        this.input.requestPointerLock(this.renderer.getDomElement());
    }

    quitToMenu() {
        this.state = CONST.STATE_MENU;
        this.hud.hide();
        this.minimap.hide();
        this.mainMenu.show();
        this.input.exitPointerLock();
    }

    levelCompleted() {
        this.state = CONST.STATE_LEVEL_COMPLETE;
        this.hud.hide();
        this.minimap.hide();
        this.input.exitPointerLock();

        this.totalTime += this.levelTime;
        this.totalKills += this.enemyManager.killCount;
        this.levelsCompleted++;

        const stats = {
            kills: this.enemyManager.killCount,
            totalEnemies: this.enemyManager.totalEnemies,
            accuracy: this.weaponManager.getAccuracy(),
            time: this.levelTime,
            hp: Math.round((this.playerController.hp / CONST.PLAYER_MAX_HP) * 100),
        };

        this.totalShots += this.weaponManager.shotsFired;
        this.totalHits += this.weaponManager.shotsHit;

        this.levelComplete.show(stats, () => {
            if (this.currentLevel < LEVELS_DATA.length - 1) {
                this._loadLevel(this.currentLevel + 1);
            } else {
                this.victory();
            }
        });
    }

    gameOver() {
        this.state = CONST.STATE_GAMEOVER;
        this.hud.hide();
        this.minimap.hide();
        this.input.exitPointerLock();

        this.gameOverScreen.show(
            this.enemyManager.killCount,
            () => this._loadLevel(this.currentLevel),
            () => this.quitToMenu()
        );
    }

    victory() {
        this.state = CONST.STATE_VICTORY;
        this.hud.hide();
        this.minimap.hide();
        this.input.exitPointerLock();

        this.totalTime += this.levelTime;
        this.totalKills += this.enemyManager.killCount;
        this.levelsCompleted++;

        this.totalShots += this.weaponManager.shotsFired;
        this.totalHits += this.weaponManager.shotsHit;

        const avgAccuracy = this.totalShots > 0
            ? Math.round((this.totalHits / this.totalShots) * 100)
            : 0;

        this.victoryScreen.show({
            totalKills: this.totalKills,
            avgAccuracy: avgAccuracy,
            totalTime: this.totalTime,
            levelsCompleted: this.levelsCompleted,
        }, () => this.quitToMenu());
    }
}
