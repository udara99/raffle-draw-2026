/* ============================================
   MAIN APP — SPA Router & Core Utilities
   ============================================ */

const App = {
    currentPage: null,
    csrfToken: null,

    init() {
        // Get CSRF token
        const meta = document.querySelector('meta[name="csrf-token"]');
        this.csrfToken = meta ? meta.getAttribute('content') : '';

        // Init sound on first user interaction
        document.addEventListener('click', () => SFX.init(), { once: true });

        // Listen for hash changes
        window.addEventListener('hashchange', () => this.route());

        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && window.location.hash === '#/raffle') {
                e.preventDefault();
                if (typeof RafflePage !== 'undefined') RafflePage.startDraw();
            }
        });

        // Initial route
        this.route();
    },

    route() {
        const hash = window.location.hash || '#/';
        const path = hash.split('?')[0];

        // Destroy current page if it has a destroy method
        if (this.currentPage && typeof this.currentPage.destroy === 'function') {
            this.currentPage.destroy();
        }

        const app = document.getElementById('app');
        if (!app) return;

        let page = null;

        switch (path) {
            case '#/':
            case '#':
                page = LandingPage;
                break;
            case '#/checkin':
                page = CheckinPage;
                break;
            case '#/raffle':
                page = RafflePage;
                break;
            case '#/draw':
                page = DrawPage;
                break;
            case '#/winners':
                page = WinnersPage;
                break;
            case '#/admin':
                page = AdminPage;
                break;
            default:
                page = LandingPage;
        }

        this.currentPage = page;
        app.innerHTML = page.render();

        if (typeof page.init === 'function') {
            page.init();
        }
    },

    // API helper
    async api(endpoint, options = {}) {
        const url = `/api${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': this.csrfToken,
            },
            ...options,
        };

        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || data.message || 'Request failed');
        }

        return data;
    },

    // Toast notifications
    toast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast--${type}`;
        toast.textContent = message;
        toast.addEventListener('click', () => {
            toast.classList.add('toast--exit');
            setTimeout(() => toast.remove(), 300);
        });

        container.appendChild(toast);

        setTimeout(() => {
            if (toast.parentNode) {
                toast.classList.add('toast--exit');
                setTimeout(() => toast.remove(), 300);
            }
        }, 4000);
    },

    // Escape HTML
    escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
};

/* ============================================
   LANDING PAGE
   ============================================ */

const LandingPage = {
    statsInterval: null,

    render() {
        return `
            <div class="landing">
                <div class="ua-logo-ring ua-logo-ring--large landing__bg-ring landing__bg-ring--1"></div>
                <div class="ua-logo-ring ua-logo-ring--large landing__bg-ring landing__bg-ring--2"></div>

                <div class="landing__logo">
                    <img src="/images/full_logo.png" alt="Union Assurance" onerror="this.parentElement.innerHTML='<div class=\\'ua-logo-ring\\'></div>'">
                </div>

                <h1 class="landing__title">Rec Club Raffle Draw 2024</h1>
                <p class="landing__subtitle">Union Assurance — A John Keells Company</p>

                <div class="landing__actions">
                    <div class="landing__card" onclick="window.location.hash='#/checkin'">
                        <div class="landing__card-icon">&#128203;</div>
                        <div class="landing__card-title">Employee Check-In</div>
                        <div class="landing__card-desc">Mark attendance for the event</div>
                    </div>
                    <div class="landing__card" onclick="window.location.hash='#/raffle'">
                        <div class="landing__card-icon">&#127922;</div>
                        <div class="landing__card-title">Raffle Draw</div>
                        <div class="landing__card-desc">Start the lucky draw</div>
                    </div>
                </div>

                <div class="landing__stats">
                    <div class="stats-bar" id="landing-stats">
                        <div class="stat-card">
                            <div class="stat-card__value" id="landing-stat-total">-</div>
                            <div class="stat-card__label">Total Employees</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-card__value" id="landing-stat-attended">-</div>
                            <div class="stat-card__label">Checked In</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-card__value" id="landing-stat-eligible">-</div>
                            <div class="stat-card__label">Ready for Draw</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    init() {
        this.loadStats();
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
            const total = document.getElementById('landing-stat-total');
            const attended = document.getElementById('landing-stat-attended');
            const eligible = document.getElementById('landing-stat-eligible');
            if (total) total.textContent = stats.total_employees;
            if (attended) attended.textContent = stats.total_attended;
            if (eligible) eligible.textContent = stats.total_eligible;
        } catch (err) {
            console.error('Failed to load stats:', err);
        }
    }
};

/* ============================================
   WINNERS PAGE
   ============================================ */

const WinnersPage = {
    render() {
        return `
            <div class="winners-page">
                <header class="page-header">
                    <div class="page-header__logo">
                        <div class="ua-logo-ring ua-logo-ring--small"></div>
                        <span class="page-header__logo-text">Union Assurance</span>
                    </div>
                    <h1 class="page-header__title">Winners</h1>
                    <nav class="page-header__nav">
                        <a href="#/">Home</a>
                        <a href="#/checkin">Check-In</a>
                        <a href="#/raffle">Raffle</a>
                    </nav>
                </header>

                <div class="winners-page__content">
                    <h2 class="winners-page__title">Raffle Draw Winners</h2>
                    <div class="winners-page__grid" id="winners-grid">
                        <div class="loading">
                            <div class="ua-logo-ring ua-logo-ring--small ua-logo-ring--spinning"></div>
                            <span class="loading__text">Loading winners...</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    async init() {
        try {
            const winners = await App.api('/raffle/winners');
            const grid = document.getElementById('winners-grid');
            if (!grid) return;

            if (winners.length === 0) {
                grid.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state__icon">&#127942;</div>
                        <div class="empty-state__text">No winners yet. The raffle hasn't started!</div>
                    </div>
                `;
                return;
            }

            grid.innerHTML = winners.map((w, i) => `
                <div class="winner-card" style="animation-delay: ${i * 0.08}s">
                    <div class="winner-card__rank">#${i + 1}</div>
                    <div class="winner-card__info">
                        <div class="winner-card__name">${App.escapeHtml(w.name)}</div>
                        <div class="winner-card__details">EPF: ${App.escapeHtml(w.epf_no)} | ${App.escapeHtml(w.division)}</div>
                    </div>
                    <div class="winner-card__time">${w.updated_at ? new Date(w.updated_at).toLocaleTimeString() : ''}</div>
                </div>
            `).join('');
        } catch (err) {
            App.toast('Failed to load winners', 'error');
        }
    }
};

/* ============================================
   ADMIN PAGE
   ============================================ */

const AdminPage = {
    authenticated: false,

    render() {
        if (!this.authenticated) {
            return `
                <div class="modal-overlay" id="admin-auth-modal">
                    <div class="modal">
                        <h2 class="modal__title">Admin Access</h2>
                        <input
                            type="password"
                            id="admin-password"
                            class="modal__input"
                            placeholder="Enter admin password"
                            autofocus
                        />
                        <div class="modal__actions">
                            <a href="#/" class="btn btn--secondary">Cancel</a>
                            <button class="btn btn--primary" onclick="AdminPage.authenticate()">Login</button>
                        </div>
                    </div>
                </div>
            `;
        }

        return this._renderDashboard();
    },

    _renderDashboard() {
        return `
            <div class="admin-page">
                <header class="page-header">
                    <div class="page-header__logo">
                        <div class="ua-logo-ring ua-logo-ring--small"></div>
                        <span class="page-header__logo-text">Union Assurance</span>
                    </div>
                    <h1 class="page-header__title">Admin Panel</h1>
                    <nav class="page-header__nav">
                        <a href="#/">Home</a>
                        <a href="#/checkin">Check-In</a>
                        <a href="#/raffle">Raffle</a>
                        <a href="#/winners">Winners</a>
                    </nav>
                </header>

                <div class="admin-page__content">
                    <h2 class="admin-page__title">Dashboard</h2>

                    <div class="admin-page__section">
                        <h3 class="admin-page__section-title">Statistics</h3>
                        <div class="stats-bar" id="admin-stats">
                            <div class="stat-card">
                                <div class="stat-card__value" id="admin-stat-total">-</div>
                                <div class="stat-card__label">Total Employees</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-card__value" id="admin-stat-attended">-</div>
                                <div class="stat-card__label">Checked In</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-card__value" id="admin-stat-eligible">-</div>
                                <div class="stat-card__label">Eligible</div>
                            </div>
                            <div class="stat-card">
                                <div class="stat-card__value" id="admin-stat-winners">-</div>
                                <div class="stat-card__label">Winners</div>
                            </div>
                        </div>
                    </div>

                    <div class="admin-page__section">
                        <h3 class="admin-page__section-title">Actions</h3>
                        <div class="admin-page__actions">
                            <button class="btn btn--danger" onclick="AdminPage.confirmReset()">Reset All Winners</button>
                            <a href="#/checkin" class="btn btn--primary">Go to Check-In</a>
                            <a href="#/raffle" class="btn btn--primary">Go to Raffle</a>
                        </div>
                    </div>

                    <div class="admin-page__section">
                        <h3 class="admin-page__section-title">Current Winners</h3>
                        <div id="admin-winners-list">
                            <div class="loading">
                                <div class="ua-logo-ring ua-logo-ring--small ua-logo-ring--spinning"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    init() {
        if (!this.authenticated) {
            const input = document.getElementById('admin-password');
            if (input) {
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') this.authenticate();
                });
                input.focus();
            }
            return;
        }

        this.loadStats();
        this.loadWinners();
    },

    authenticate() {
        const input = document.getElementById('admin-password');
        if (!input) return;

        if (input.value === 'ua2024admin') {
            this.authenticated = true;
            const app = document.getElementById('app');
            if (app) {
                app.innerHTML = this._renderDashboard();
                this.loadStats();
                this.loadWinners();
            }
        } else {
            App.toast('Incorrect password', 'error');
            input.value = '';
            input.focus();
        }
    },

    async loadStats() {
        try {
            const stats = await App.api('/stats');
            const el = (id) => document.getElementById(id);
            const total = el('admin-stat-total');
            const attended = el('admin-stat-attended');
            const eligible = el('admin-stat-eligible');
            const winners = el('admin-stat-winners');
            if (total) total.textContent = stats.total_employees;
            if (attended) attended.textContent = stats.total_attended;
            if (eligible) eligible.textContent = stats.total_eligible;
            if (winners) winners.textContent = stats.total_winners;
        } catch (err) {
            console.error('Failed to load admin stats:', err);
        }
    },

    async loadWinners() {
        try {
            const winners = await App.api('/raffle/winners');
            const list = document.getElementById('admin-winners-list');
            if (!list) return;

            if (winners.length === 0) {
                list.innerHTML = `<div class="empty-state"><div class="empty-state__text">No winners yet.</div></div>`;
                return;
            }

            list.innerHTML = winners.map((w, i) => `
                <div class="winner-item" style="animation-delay: ${i * 0.05}s">
                    <div class="winner-item__rank">#${i + 1}</div>
                    <div class="winner-item__info">
                        <div class="winner-item__name">${App.escapeHtml(w.name)}</div>
                        <div class="winner-item__details">EPF: ${App.escapeHtml(w.epf_no)} | ${App.escapeHtml(w.division)}</div>
                    </div>
                </div>
            `).join('');
        } catch (err) {
            console.error('Failed to load winners:', err);
        }
    },

    confirmReset() {
        const app = document.getElementById('app');
        if (!app) return;

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'reset-confirm-modal';
        modal.innerHTML = `
            <div class="modal">
                <h2 class="modal__title">Confirm Reset</h2>
                <p class="confirm-modal__text">
                    Are you sure you want to reset all winners? This action cannot be undone.
                    All employees will become eligible for the draw again.
                </p>
                <div class="modal__actions">
                    <button class="btn btn--secondary" onclick="document.getElementById('reset-confirm-modal').remove()">Cancel</button>
                    <button class="btn btn--danger" onclick="AdminPage.resetWinners()">Yes, Reset</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    async resetWinners() {
        const modal = document.getElementById('reset-confirm-modal');
        if (modal) modal.remove();

        try {
            await App.api('/raffle/reset', { method: 'POST' });
            App.toast('All winners have been reset', 'success');
            this.loadStats();
            this.loadWinners();
        } catch (err) {
            App.toast('Failed to reset winners', 'error');
        }
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => App.init());
