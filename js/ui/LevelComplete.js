// ============================================================
// LEVEL COMPLETE — Stats: kills, accuracy, time. NEXT button
// ============================================================
class LevelComplete {
    constructor() {
        this.container = null;
        this.onNext = null;
    }

    init() {
        this.container = document.createElement('div');
        this.container.style.cssText = `
            display: none;
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.9);
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 700;
            font-family: ${CONST.HUD_FONT};
        `;

        this.title = document.createElement('div');
        this.title.style.cssText = 'font-size: 36px; color: #FFAA00; margin-bottom: 30px;';
        this.title.textContent = 'LEVEL COMPLETE';
        this.container.appendChild(this.title);

        this.statsEl = document.createElement('div');
        this.statsEl.style.cssText = `
            font-size: 18px;
            color: #CCCCCC;
            line-height: 2;
            text-align: left;
            margin-bottom: 40px;
        `;
        this.container.appendChild(this.statsEl);

        const nextBtn = document.createElement('div');
        nextBtn.style.cssText = `
            font-size: 24px;
            color: #FFAA00;
            border: 2px solid #FFAA00;
            padding: 10px 40px;
            cursor: pointer;
            letter-spacing: 3px;
        `;
        nextBtn.textContent = 'SUIVANT ►';
        nextBtn.addEventListener('click', () => {
            this.hide();
            if (this.onNext) this.onNext();
        });
        nextBtn.addEventListener('mouseenter', () => { nextBtn.style.background = '#FFAA00'; nextBtn.style.color = '#000'; });
        nextBtn.addEventListener('mouseleave', () => { nextBtn.style.background = 'transparent'; nextBtn.style.color = '#FFAA00'; });
        this.container.appendChild(nextBtn);

        document.getElementById('ui-overlay').appendChild(this.container);
    }

    show(stats, onNext) {
        this.onNext = onNext;
        this.statsEl.innerHTML = `
            KILLS: <span style="color:#FF4444">${stats.kills}/${stats.totalEnemies}</span><br>
            PRÉCISION: <span style="color:#FFAA00">${stats.accuracy}%</span><br>
            TEMPS: <span style="color:#44AAFF">${this._formatTime(stats.time)}</span><br>
            SANTÉ: <span style="color:#00FF00">${stats.hp}%</span>
        `;
        this.container.style.display = 'flex';
    }

    _formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    }

    hide() { this.container.style.display = 'none'; }
}
