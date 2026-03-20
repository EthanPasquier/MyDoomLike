// ============================================================
// MAIN MENU — Title screen, PLAY button, instructions
// ============================================================
class MainMenu {
    constructor() {
        this.container = null;
        this.onPlay = null;
    }

    init(onPlay) {
        this.onPlay = onPlay;

        this.container = document.createElement('div');
        this.container.id = 'main-menu';
        this.container.style.cssText = `
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: linear-gradient(180deg, #0a0000 0%, #1a0505 50%, #0a0000 100%);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            font-family: ${CONST.HUD_FONT};
        `;

        // Title
        const title = document.createElement('div');
        title.style.cssText = `
            font-size: 48px;
            color: #FF3300;
            text-shadow: 0 0 20px #FF0000, 0 0 40px #880000;
            margin-bottom: 10px;
            font-weight: bold;
            letter-spacing: 4px;
        `;
        title.textContent = 'EPSTEIN ISLAND';
        this.container.appendChild(title);

        const subtitle = document.createElement('div');
        subtitle.style.cssText = `
            font-size: 24px;
            color: #FFAA00;
            text-shadow: 0 0 10px #FF8800;
            margin-bottom: 50px;
            letter-spacing: 2px;
        `;
        subtitle.textContent = ':: DOOM ::';
        this.container.appendChild(subtitle);

        // Play button
        const playBtn = document.createElement('div');
        playBtn.style.cssText = `
            font-size: 28px;
            color: #FFAA00;
            border: 2px solid #FFAA00;
            padding: 12px 50px;
            cursor: pointer;
            margin-bottom: 40px;
            letter-spacing: 4px;
            transition: all 0.2s;
        `;
        playBtn.textContent = '► PLAY';
        playBtn.addEventListener('mouseenter', () => {
            playBtn.style.background = '#FFAA00';
            playBtn.style.color = '#000';
        });
        playBtn.addEventListener('mouseleave', () => {
            playBtn.style.background = 'transparent';
            playBtn.style.color = '#FFAA00';
        });
        playBtn.addEventListener('click', () => {
            this.hide();
            if (this.onPlay) this.onPlay();
        });
        this.container.appendChild(playBtn);

        // Instructions
        const instructions = document.createElement('div');
        instructions.style.cssText = `
            font-size: 13px;
            color: #777;
            line-height: 1.8;
            text-align: center;
        `;
        instructions.innerHTML = `
            ZQSD / WASD — Déplacer<br>
            SOURIS — Viser<br>
            CLIC GAUCHE — Tirer<br>
            E — Interagir / Ouvrir<br>
            1/2 — Changer d'arme<br>
            ESPACE — Sauter<br>
            ESC — Pause
        `;
        this.container.appendChild(instructions);

        // Version
        const version = document.createElement('div');
        version.style.cssText = 'position: absolute; bottom: 15px; right: 20px; color: #333; font-size: 11px;';
        version.textContent = 'v1.0 — Three.js';
        this.container.appendChild(version);

        document.getElementById('ui-overlay').appendChild(this.container);
    }

    show() { this.container.style.display = 'flex'; }
    hide() { this.container.style.display = 'none'; }
}
