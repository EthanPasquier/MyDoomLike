// ============================================================
// VICTORY SCREEN — Final victory, total stats, REPLAY
// ============================================================
class VictoryScreen {
    constructor() {
        this.container = null;
    }

    init() {
        this.container = document.createElement('div');
        this.container.style.cssText = `
            display: none;
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: linear-gradient(180deg, #000800 0%, #002200 50%, #000800 100%);
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 900;
            font-family: ${CONST.HUD_FONT};
        `;

        const title = document.createElement('div');
        title.style.cssText = `
            font-size: 48px;
            color: #FFAA00;
            text-shadow: 0 0 20px #FFAA00;
            margin-bottom: 10px;
            font-weight: bold;
            letter-spacing: 4px;
        `;
        title.textContent = 'VICTOIRE';
        this.container.appendChild(title);

        const subtitle = document.createElement('div');
        subtitle.style.cssText = 'font-size: 18px; color: #88FF88; margin-bottom: 30px;';
        subtitle.textContent = "L'île est libérée. Justice est faite.";
        this.container.appendChild(subtitle);

        this.statsEl = document.createElement('div');
        this.statsEl.style.cssText = `
            font-size: 16px;
            color: #CCCCCC;
            line-height: 2;
            text-align: left;
            margin-bottom: 40px;
            background: rgba(0,0,0,0.4);
            padding: 20px 30px;
            border: 1px solid #444;
        `;
        this.container.appendChild(this.statsEl);

        this.replayBtn = document.createElement('div');
        this.replayBtn.style.cssText = `
            font-size: 24px;
            color: #FFAA00;
            border: 2px solid #FFAA00;
            padding: 10px 40px;
            cursor: pointer;
            letter-spacing: 3px;
        `;
        this.replayBtn.textContent = 'REJOUER';
        this.replayBtn.addEventListener('mouseenter', () => { this.replayBtn.style.background = '#FFAA00'; this.replayBtn.style.color = '#000'; });
        this.replayBtn.addEventListener('mouseleave', () => { this.replayBtn.style.background = 'transparent'; this.replayBtn.style.color = '#FFAA00'; });
        this.container.appendChild(this.replayBtn);

        document.getElementById('ui-overlay').appendChild(this.container);
    }

    show(stats, onReplay) {
        this.statsEl.innerHTML = `
            — STATISTIQUES FINALES —<br><br>
            TOTAL KILLS: <span style="color:#FF4444">${stats.totalKills}</span><br>
            PRÉCISION MOYENNE: <span style="color:#FFAA00">${stats.avgAccuracy}%</span><br>
            TEMPS TOTAL: <span style="color:#44AAFF">${this._formatTime(stats.totalTime)}</span><br>
            NIVEAUX COMPLÉTÉS: <span style="color:#88FF88">${stats.levelsCompleted}/4</span>
        `;

        this.replayBtn.onclick = () => { this.hide(); onReplay(); };
        this.container.style.display = 'flex';
    }

    _formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    }

    hide() { this.container.style.display = 'none'; }
}
