/* ============================================
   DRAW ANIMATION PAGE — The main event
   ============================================ */

const DrawPage = {
    eligibleNames: [],
    winner: null,
    isDrawing: false,
    animFrame: null,

    render() {
        return `
            <div class="draw-page" id="draw-page">
                <div class="draw-page__bg">
                    <div class="bg-rings">
                        <div class="bg-ring bg-ring--1"></div>
                        <div class="bg-ring bg-ring--2"></div>
                        <div class="bg-ring bg-ring--3"></div>
                    </div>
                </div>

                <div class="draw-page__content">
                    <!-- Phase: Loading -->
                    <div id="draw-loading" class="loading">
                        <div class="ua-logo-ring ua-logo-ring--spinning"></div>
                        <span class="loading__text">Preparing raffle draw...</span>
                    </div>

                    <!-- Phase: Name Scroller -->
                    <div id="draw-scroller" style="display:none;">
                        <div class="name-scroller" id="name-scroller">
                            <div class="name-scroller__inner" id="name-scroller-inner"></div>
                        </div>
                    </div>

                    <!-- Phase: Winner Reveal -->
                    <div id="draw-winner" class="winner-reveal">
                        <h2 class="winner-reveal__heading">WINNER</h2>
                        <div class="winner-reveal__card">
                            <div class="winner-reveal__name" id="winner-name"></div>
                            <div class="winner-reveal__epf" id="winner-epf"></div>
                            <div class="winner-reveal__division" id="winner-division"></div>
                        </div>
                        <div class="draw-page__actions">
                            <button class="btn btn--primary btn--large btn--glow" onclick="DrawPage.drawAgain()">Draw Again</button>
                            <a href="#/winners" class="btn btn--secondary btn--large">View All Winners</a>
                            <a href="#/raffle" class="btn btn--secondary btn--large">Back to Control</a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    async init() {
        SFX.init();

        // Load eligible employees
        try {
            const eligible = await App.api('/raffle/eligible');
            this.eligibleNames = eligible;

            if (eligible.length < 1) {
                App.toast('No eligible employees for the draw!', 'error');
                window.location.hash = '#/raffle';
                return;
            }

            if (eligible.length < 5) {
                App.toast(`Warning: Only ${eligible.length} eligible employees remaining`, 'info');
            }

            // Auto-start if URL has ?start=true or just start automatically
            const hash = window.location.hash;
            this.startDraw();

        } catch (err) {
            App.toast('Failed to load eligible employees', 'error');
            window.location.hash = '#/raffle';
        }
    },

    async startDraw() {
        if (this.isDrawing) return;
        this.isDrawing = true;

        const loading = document.getElementById('draw-loading');
        const scroller = document.getElementById('draw-scroller');
        const winnerEl = document.getElementById('draw-winner');

        if (loading) loading.style.display = 'none';
        if (scroller) scroller.style.display = 'block';
        if (winnerEl) winnerEl.classList.remove('winner-reveal--active');

        // Phase 1: Call API first to get winner
        let winnerData;
        try {
            const response = await App.api('/raffle/draw', { method: 'POST' });
            winnerData = response.winner;
        } catch (err) {
            App.toast(err.message || 'Draw failed!', 'error');
            this.isDrawing = false;
            if (loading) loading.style.display = 'flex';
            if (scroller) scroller.style.display = 'none';
            return;
        }

        // Phase 1: Spinning names animation
        SFX.playDrumRoll(3.5);
        await this._animateNameScroll(winnerData, 3500);

        // Phase 2: Dramatic pause
        await this._wait(500);

        // Phase 2: Reveal winner
        if (scroller) scroller.style.display = 'none';

        const nameEl = document.getElementById('winner-name');
        const epfEl = document.getElementById('winner-epf');
        const divEl = document.getElementById('winner-division');

        if (nameEl) nameEl.textContent = winnerData.name;
        if (epfEl) epfEl.textContent = `EPF: ${winnerData.epf_no}`;
        if (divEl) divEl.textContent = winnerData.division;

        if (winnerEl) {
            winnerEl.classList.add('winner-reveal--active');
            winnerEl.style.display = 'flex';
        }

        // Phase 3: Celebration!
        SFX.playFanfare();
        Fireworks.start(5000);
        Confetti.start(5000);

        this.winner = winnerData;
        this.isDrawing = false;
    },

    async _animateNameScroll(winner, duration) {
        const inner = document.getElementById('name-scroller-inner');
        const container = document.getElementById('name-scroller');
        if (!inner || !container) return;

        // Build a shuffled list of names, ensuring winner is at the end
        const names = this.eligibleNames
            .filter(e => e.id !== winner.id)
            .map(e => e.name)
            .sort(() => Math.random() - 0.5);

        // Pad the list for smooth scrolling
        const displayNames = [];
        while (displayNames.length < 80) {
            displayNames.push(...names.sort(() => Math.random() - 0.5));
        }
        // Winner is the last name
        displayNames.push(winner.name);

        const itemHeight = container.offsetHeight || 120;

        inner.innerHTML = displayNames.map((name, i) => `
            <div class="name-scroller__item" style="height:${itemHeight}px">${this._escapeHtml(name)}</div>
        `).join('');

        const totalItems = displayNames.length;
        const targetIndex = totalItems - 1; // Winner is last
        const targetOffset = -(targetIndex * itemHeight);

        return new Promise(resolve => {
            const startTime = performance.now();

            const animate = (time) => {
                const elapsed = time - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Easing: starts fast, slows down dramatically at end
                // Using custom easing for slot-machine feel
                const eased = 1 - Math.pow(1 - progress, 3);

                const currentOffset = eased * targetOffset;
                inner.style.transform = `translateY(${currentOffset}px)`;

                // Add blur effect during fast scrolling
                if (progress < 0.7) {
                    container.classList.add('name-scroller--blurred');
                } else {
                    container.classList.remove('name-scroller--blurred');
                }

                if (progress < 1) {
                    this.animFrame = requestAnimationFrame(animate);
                } else {
                    inner.style.transform = `translateY(${targetOffset}px)`;
                    container.classList.remove('name-scroller--blurred');

                    // Highlight the winner name
                    const items = inner.querySelectorAll('.name-scroller__item');
                    if (items[targetIndex]) {
                        items[targetIndex].classList.add('name-scroller__item--active');
                        items[targetIndex].style.color = '#FFD700';
                        items[targetIndex].style.filter = 'none';
                        items[targetIndex].style.opacity = '1';
                    }
                    resolve();
                }
            };

            this.animFrame = requestAnimationFrame(animate);
        });
    },

    drawAgain() {
        SFX.init();
        // Reset and redraw
        const winnerEl = document.getElementById('draw-winner');
        if (winnerEl) {
            winnerEl.classList.remove('winner-reveal--active');
            winnerEl.style.display = 'none';
        }

        Fireworks.stop();
        Confetti.stop();

        // Reload eligible list and draw again
        this._reloadAndDraw();
    },

    async _reloadAndDraw() {
        const loading = document.getElementById('draw-loading');
        if (loading) loading.style.display = 'flex';

        try {
            const eligible = await App.api('/raffle/eligible');
            this.eligibleNames = eligible;

            if (eligible.length < 1) {
                App.toast('No more eligible employees!', 'error');
                window.location.hash = '#/raffle';
                return;
            }

            if (loading) loading.style.display = 'none';
            this.startDraw();
        } catch (err) {
            App.toast('Failed to reload eligible list', 'error');
        }
    },

    destroy() {
        if (this.animFrame) {
            cancelAnimationFrame(this.animFrame);
            this.animFrame = null;
        }
        Fireworks.stop();
        Confetti.stop();
        this.isDrawing = false;
    },

    _wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    _escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
};

window.DrawPage = DrawPage;
