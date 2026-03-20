// ============================================================
// GAME OVER — YOU DIED, kills, RETRY/MENU
// ============================================================
class GameOverScreen {
    constructor() {
        this.container = null;
    }

    init() {
        this.container = document.createElement('div');
        this.container.style.cssText = `
            display: none;
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(80,0,0,0.9);
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 800;
            font-family: ${CONST.HUD_FONT};
        `;

        const title = document.createElement('div');
        title.style.cssText = `
            font-size: 64px;
            color: #FF0000;
            text-shadow: 0 0 30px #FF0000;
            margin-bottom: 15px;
            font-weight: bold;
        `;
        title.textContent = 'YOU DIED';
        this.container.appendChild(title);

        this.statsEl = document.createElement('div');
        this.statsEl.style.cssText = 'font-size: 16px; color: #CC8888; margin-bottom: 40px; line-height: 1.8;';
        this.container.appendChild(this.statsEl);

        this.buttonsEl = document.createElement('div');
        this.buttonsEl.style.cssText = 'display: flex; gap: 20px;';
        this.container.appendChild(this.buttonsEl);

        document.getElementById('ui-overlay').appendChild(this.container);
    }

    show(kills, onRetry, onMenu) {
        this.statsEl.textContent = `Kills: ${kills}`;

        this.buttonsEl.innerHTML = '';
        this._addButton('RETRY', onRetry);
        this._addButton('MENU', onMenu);

        this.container.style.display = 'flex';
    }

    _addButton(text, onClick) {
        const btn = document.createElement('div');
        btn.style.cssText = `
            font-size: 22px;
            color: #FFAA00;
            border: 2px solid #FFAA00;
            padding: 10px 35px;
            cursor: pointer;
            letter-spacing: 2px;
        `;
        btn.textContent = text;
        btn.addEventListener('click', () => { this.hide(); onClick(); });
        btn.addEventListener('mouseenter', () => { btn.style.background = '#FFAA00'; btn.style.color = '#000'; });
        btn.addEventListener('mouseleave', () => { btn.style.background = 'transparent'; btn.style.color = '#FFAA00'; });
        this.buttonsEl.appendChild(btn);
    }

    hide() { this.container.style.display = 'none'; }
}
