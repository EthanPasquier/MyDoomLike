// ============================================================
// DIALOGUE SYSTEM — Overlay HTML, typewriter, choices
// ============================================================
class DialogueSystem {
    constructor() {
        this.container = null;
        this.nameEl = null;
        this.textEl = null;
        this.choicesEl = null;
        this.promptEl = null;

        this.active = false;
        this.currentDialogue = null;
        this.currentLineIndex = 0;
        this.typewriterText = '';
        this.typewriterIndex = 0;
        this.typewriterTimer = 0;
        this.typewriterSpeed = 0.03; // seconds per char
        this.isTyping = false;
        this.onClose = null;
    }

    init() {
        // Create dialogue overlay
        this.container = document.createElement('div');
        this.container.id = 'dialogue-container';
        this.container.style.cssText = `
            display: none;
            position: fixed;
            bottom: 80px;
            left: 50%;
            transform: translateX(-50%);
            width: 600px;
            max-width: 90%;
            background: rgba(0,0,0,0.85);
            border: 2px solid #FFAA00;
            padding: 20px;
            font-family: "Courier New", monospace;
            color: #FFFFFF;
            z-index: 200;
            pointer-events: auto;
        `;

        this.nameEl = document.createElement('div');
        this.nameEl.style.cssText = 'color: #FFAA00; font-weight: bold; margin-bottom: 10px; font-size: 16px;';
        this.container.appendChild(this.nameEl);

        this.textEl = document.createElement('div');
        this.textEl.style.cssText = 'font-size: 14px; line-height: 1.5; min-height: 40px; margin-bottom: 10px;';
        this.container.appendChild(this.textEl);

        this.choicesEl = document.createElement('div');
        this.choicesEl.style.cssText = 'margin-top: 10px;';
        this.container.appendChild(this.choicesEl);

        this.promptEl = document.createElement('div');
        this.promptEl.style.cssText = 'color: #888; font-size: 12px; margin-top: 10px; text-align: right;';
        this.promptEl.textContent = '[E] Continuer | [ESC] Fermer';
        this.container.appendChild(this.promptEl);

        document.getElementById('ui-overlay').appendChild(this.container);
    }

    start(dialogueKey, onClose) {
        this.currentDialogue = DIALOGUES_DATA[dialogueKey];
        if (!this.currentDialogue) return;

        this.active = true;
        this.currentLineIndex = 0;
        this.onClose = onClose;
        this.container.style.display = 'block';
        this._showLine(0);
    }

    _showLine(index) {
        const line = this.currentDialogue.lines[index];
        if (!line) {
            this.close();
            return;
        }

        this.currentLineIndex = index;
        this.nameEl.textContent = this.currentDialogue.name;
        this.typewriterText = line.text;
        this.typewriterIndex = 0;
        this.typewriterTimer = 0;
        this.isTyping = true;
        this.textEl.textContent = '';
        this.choicesEl.innerHTML = '';

        // Show choices if any (after text completes)
        if (line.choices) {
            this.promptEl.textContent = '[ESC] Fermer';
        } else {
            this.promptEl.textContent = line.next !== null && line.next !== undefined
                ? '[E] Continuer | [ESC] Fermer'
                : '[E/ESC] Fermer';
        }
    }

    update(dt, input) {
        if (!this.active) return;

        // Typewriter
        if (this.isTyping) {
            this.typewriterTimer += dt;
            while (this.typewriterTimer >= this.typewriterSpeed && this.typewriterIndex < this.typewriterText.length) {
                this.typewriterIndex++;
                this.typewriterTimer -= this.typewriterSpeed;
            }
            this.textEl.textContent = this.typewriterText.substring(0, this.typewriterIndex);

            if (this.typewriterIndex >= this.typewriterText.length) {
                this.isTyping = false;
                this._showChoices();
            }

            // Skip typewriter
            if (input.isKeyPressed('e')) {
                this.typewriterIndex = this.typewriterText.length;
                this.textEl.textContent = this.typewriterText;
                this.isTyping = false;
                this._showChoices();
                return;
            }
        } else {
            // Advance / choose
            if (input.isKeyPressed('e')) {
                const line = this.currentDialogue.lines[this.currentLineIndex];
                if (!line.choices) {
                    if (line.next !== null && line.next !== undefined) {
                        this._showLine(line.next);
                    } else {
                        this.close();
                    }
                }
            }
        }

        if (input.isKeyPressed('escape')) {
            this.close();
        }
    }

    _showChoices() {
        const line = this.currentDialogue.lines[this.currentLineIndex];
        if (!line.choices) return;

        this.choicesEl.innerHTML = '';
        line.choices.forEach((choice, i) => {
            const btn = document.createElement('div');
            btn.style.cssText = `
                color: #FFAA00;
                cursor: pointer;
                padding: 5px 0;
                font-size: 14px;
            `;
            btn.textContent = `[${i + 1}] ${choice.text}`;
            btn.addEventListener('click', () => {
                this._showLine(choice.next);
            });
            btn.addEventListener('mouseenter', () => { btn.style.color = '#FFFFFF'; });
            btn.addEventListener('mouseleave', () => { btn.style.color = '#FFAA00'; });
            this.choicesEl.appendChild(btn);
        });

        // Also allow keyboard 1,2 for choices
        this._pendingChoices = line.choices;
    }

    handleChoiceInput(input) {
        if (!this._pendingChoices) return;
        for (let i = 0; i < this._pendingChoices.length; i++) {
            if (input.isKeyPressed(String(i + 1))) {
                const next = this._pendingChoices[i].next;
                this._pendingChoices = null;
                if (next !== null && next !== undefined) {
                    this._showLine(next);
                } else {
                    this.close();
                }
                return;
            }
        }
    }

    close() {
        this.active = false;
        this.container.style.display = 'none';
        this._pendingChoices = null;
        if (this.onClose) this.onClose();
    }

    isActive() {
        return this.active;
    }
}
