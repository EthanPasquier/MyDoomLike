// ============================================================
// INTRO SCREEN — Level intro text, skip on click/key
// ============================================================
class IntroScreen {
    constructor() {
        this.container = null;
        this.onDone = null;
    }

    init() {
        this.container = document.createElement('div');
        this.container.style.cssText = `
            display: none;
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.95);
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 600;
            font-family: ${CONST.HUD_FONT};
            cursor: pointer;
        `;

        this.levelName = document.createElement('div');
        this.levelName.style.cssText = 'font-size: 32px; color: #FF3300; margin-bottom: 8px; letter-spacing: 3px;';
        this.container.appendChild(this.levelName);

        this.levelSubtitle = document.createElement('div');
        this.levelSubtitle.style.cssText = 'font-size: 16px; color: #FFAA00; margin-bottom: 40px;';
        this.container.appendChild(this.levelSubtitle);

        this.textEl = document.createElement('div');
        this.textEl.style.cssText = `
            font-size: 16px;
            color: #CCCCCC;
            max-width: 500px;
            text-align: center;
            line-height: 1.8;
            white-space: pre-line;
            margin-bottom: 40px;
        `;
        this.container.appendChild(this.textEl);

        const skipText = document.createElement('div');
        skipText.style.cssText = 'font-size: 14px; color: #555; animation: blink 1.5s infinite;';
        skipText.textContent = 'Cliquer pour continuer...';
        this.container.appendChild(skipText);

        this.container.addEventListener('click', () => this._skip());

        document.getElementById('ui-overlay').appendChild(this.container);
    }

    show(levelData, onDone) {
        this.onDone = onDone;
        this.levelName.textContent = levelData.name.toUpperCase();
        this.levelSubtitle.textContent = levelData.subtitle || '';
        this.textEl.textContent = levelData.introText || '';
        this.container.style.display = 'flex';

        // Also allow keyboard skip
        this._keyHandler = (e) => {
            if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
                this._skip();
            }
        };
        document.addEventListener('keydown', this._keyHandler);
    }

    _skip() {
        this.container.style.display = 'none';
        document.removeEventListener('keydown', this._keyHandler);
        if (this.onDone) this.onDone();
    }

    hide() {
        this.container.style.display = 'none';
        if (this._keyHandler) document.removeEventListener('keydown', this._keyHandler);
    }
}
