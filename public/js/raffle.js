/* ============================================
   RAFFLE CONTROL PAGE — CEO's view
   ============================================ */

const RafflePage = {
    statsInterval: null,

    render() {
        return `
            <div class="raffle-control">
                <div class="bg-rings">
                    <div class="bg-ring bg-ring--1"></div>
                    <div class="bg-ring bg-ring--2"></div>
                    <div class="bg-ring bg-ring--3"></div>
                </div>

                <div class="raffle-control__logo" style="position:relative;z-index:1;">
                    <img src="/images/full_logo.png" alt="Union Assurance" onerror="this.style.display='none'">
                    <div class="ua-logo-ring" style="display:none;"></div>
                </div>

                <h1 class="raffle-control__title" style="position:relative;z-index:1;">Rec Club Raffle Draw 2024</h1>

                <div class="raffle-control__stats" id="raffle-stats" style="position:relative;z-index:1;">
                    <div class="raffle-stat">
                        <div class="raffle-stat__value" id="stat-attended">-</div>
                        <div class="raffle-stat__label">Checked In</div>
                    </div>
                    <div class="raffle-stat">
                        <div class="raffle-stat__value" id="stat-eligible">-</div>
                        <div class="raffle-stat__label">Eligible</div>
                    </div>
                    <div class="raffle-stat">
                        <div class="raffle-stat__value" id="stat-winners">-</div>
                        <div class="raffle-stat__label">Winners</div>
                    </div>
                </div>

                <div class="raffle-control__draw-section" style="position:relative;z-index:1;">
                    <button class="btn btn--primary btn--massive btn--glow" id="start-draw-btn" onclick="RafflePage.startDraw()">
                        START RAFFLE DRAW
                    </button>
                    <div class="raffle-control__manual">
                        <a href="#/draw?start=true">Or click here to start manually</a>
                    </div>
                </div>

                <div class="raffle-control__winners" id="previous-winners" style="position:relative;z-index:1;">
                    <h3 class="raffle-control__winners-title">Previous Winners</h3>
                    <div class="winners-list" id="winners-list">
                        <div class="loading">
                            <div class="ua-logo-ring ua-logo-ring--small ua-logo-ring--spinning"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    init() {
        this.loadStats();
        this.loadWinners();
        this.statsInterval = setInterval(() => this.loadStats(), 5000);
    },

    destroy() {
        if (this.statsInterval) {
            clearInterval(this.statsInterval);
            this.statsInterval = null;
        }
    },

    async loadStats() {
        try {
            const stats = await App.api('/stats');
            const attended = document.getElementById('stat-attended');
            const eligible = document.getElementById('stat-eligible');
            const winners = document.getElementById('stat-winners');

            if (attended) attended.textContent = stats.total_attended;
            if (eligible) eligible.textContent = stats.total_eligible;
            if (winners) winners.textContent = stats.total_winners;

            // Update draw button state
            const btn = document.getElementById('start-draw-btn');
            if (btn) {
                if (stats.total_eligible < 1) {
                    btn.disabled = true;
                    btn.textContent = 'NO ELIGIBLE EMPLOYEES';
                    btn.classList.remove('btn--glow');
                } else {
                    btn.disabled = false;
                    btn.textContent = 'START RAFFLE DRAW';
                    btn.classList.add('btn--glow');
                }
            }
        } catch (err) {
            console.error('Failed to load stats:', err);
        }
    },

    async loadWinners() {
        try {
            const winners = await App.api('/raffle/winners');
            const list = document.getElementById('winners-list');
            if (!list) return;

            if (winners.length === 0) {
                list.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state__text">No winners yet. Start the raffle!</div>
                    </div>
                `;
                return;
            }

            list.innerHTML = winners.map((w, i) => `
                <div class="winner-item" style="animation-delay: ${i * 0.05}s">
                    <div class="winner-item__rank">#${i + 1}</div>
                    <div class="winner-item__info">
                        <div class="winner-item__name">${this._escapeHtml(w.name)}</div>
                        <div class="winner-item__details">EPF: ${this._escapeHtml(w.epf_no)} | ${this._escapeHtml(w.division)}</div>
                    </div>
                </div>
            `).join('');
        } catch (err) {
            console.error('Failed to load winners:', err);
        }
    },

    startDraw() {
        SFX.init();
        window.location.hash = '#/draw';
    },

    _escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
};

window.RafflePage = RafflePage;
