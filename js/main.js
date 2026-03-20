// ============================================================
// MAIN — Bootstrap: create Game, launch loop
// ============================================================
window.addEventListener('DOMContentLoaded', async () => {
    const game = new Game();
    await game.init();
});
