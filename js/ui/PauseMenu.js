// ============================================================
// PAUSE MENU — ESC pause, RESUME/QUIT
// ============================================================
class PauseMenu {
    constructor() {
        this.container = null;
        this.onResume = null;
        this.onQuit = null;
    }

    init(onResume, onQuit) {
        this.onResume = onResume;
        this.onQuit = onQuit;

        this.container = document.createElement('div');
        this.container.style.cssText = `
            display: none;
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.8);
            display: none;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 500;
            font-family: ${CONST.HUD_FONT};
        `;

        const title = document.createElement('div');
        title.style.cssText = 'font-size: 36px; color: #FFAA00; margin-bottom: 40px;';
        title.textContent = '— PAUSE —';
        this.container.appendChild(title);

        this._addButton('RESUME', () => { this.hide(); if (this.onResume) this.onResume(); });
        this._addButton('QUIT', () => { this.hide(); if (this.onQuit) this.onQuit(); });

        document.getElementById('ui-overlay').appendChild(this.container);
    }

    _addButton(text, onClick) {
        const btn = document.createElement('div');
        btn.style.cssText = `
            font-size: 22px;
            color: #FFFFFF;
            padding: 10px 40px;
            margin: 8px;
            cursor: pointer;
            border: 1px solid transparent;
            letter-spacing: 2px;
        `;
        btn.textContent = text;
        btn.addEventListener('mouseenter', () => { btn.style.border = '1px solid #FFAA00'; btn.style.color = '#FFAA00'; });
        btn.addEventListener('mouseleave', () => { btn.style.border = '1px solid transparent'; btn.style.color = '#FFFFFF'; });
        btn.addEventListener('click', onClick);
        this.container.appendChild(btn);
    }

    show() { this.container.style.display = 'flex'; }
    hide() { this.container.style.display = 'none'; }
}
