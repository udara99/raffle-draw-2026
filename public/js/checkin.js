/* ============================================
   CHECK-IN PAGE — Employee search & attendance
   ============================================ */

const CheckinPage = {
    searchTimeout: null,
    recentCheckins: [],

    render() {
        return `
            <div class="checkin">
                <header class="page-header">
                    <div class="page-header__logo">
                        <div class="ua-logo-ring ua-logo-ring--small"></div>
                        <span class="page-header__logo-text">Union Assurance</span>
                    </div>
                    <h1 class="page-header__title">Employee Check-In</h1>
                    <nav class="page-header__nav">
                        <a href="#/">Home</a>
                        <a href="#/raffle">Raffle</a>
                        <a href="#/winners">Winners</a>
                    </nav>
                </header>

                <div class="checkin__content">
                    <div class="checkin__search-wrapper">
                        <div class="checkin__search-box">
                            <span class="checkin__search-icon">&#128269;</span>
                            <input
                                type="text"
                                id="checkin-search"
                                class="checkin__search-input"
                                placeholder="Search by EPF No, Name, or NIC..."
                                autocomplete="off"
                            />
                        </div>
                    </div>

                    <div id="search-results" class="checkin__results"></div>

                    <div class="recent-checkins" id="recent-checkins-section" style="display:none;">
                        <h3 class="recent-checkins__title">Recently Checked In</h3>
                        <div id="recent-checkins-list" class="recent-checkins__list"></div>
                    </div>
                </div>
            </div>
        `;
    },

    init() {
        const searchInput = document.getElementById('checkin-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(this.searchTimeout);
                this.searchTimeout = setTimeout(() => {
                    this.search(e.target.value.trim());
                }, 300);
            });

            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    clearTimeout(this.searchTimeout);
                    this.search(e.target.value.trim());
                }
            });

            searchInput.focus();
        }

        this._loadRecentCheckins();
    },

    async search(query) {
        const resultsEl = document.getElementById('search-results');
        if (!resultsEl) return;

        if (!query) {
            resultsEl.innerHTML = '';
            return;
        }

        resultsEl.innerHTML = `
            <div class="loading">
                <div class="ua-logo-ring ua-logo-ring--small ua-logo-ring--spinning"></div>
                <span class="loading__text">Searching...</span>
            </div>
        `;

        try {
            const response = await App.api(`/employees/search?q=${encodeURIComponent(query)}`);
            this._renderResults(response);
        } catch (err) {
            resultsEl.innerHTML = `<div class="checkin__empty">Error searching. Please try again.</div>`;
        }
    },

    _renderResults(employees) {
        const resultsEl = document.getElementById('search-results');
        if (!resultsEl) return;

        if (employees.length === 0) {
            resultsEl.innerHTML = `<div class="checkin__empty">No employees found. Try a different search.</div>`;
            return;
        }

        resultsEl.innerHTML = employees.map((emp, i) => `
            <div class="employee-card ${emp.is_attended ? 'employee-card--attended' : ''}" style="animation-delay: ${i * 0.05}s" data-id="${emp.id}">
                <div class="employee-card__info">
                    <div class="employee-card__epf">EPF: ${this._escapeHtml(emp.epf_no)}</div>
                    <div class="employee-card__name">${this._escapeHtml(emp.name)}</div>
                    <div class="employee-card__division">${this._escapeHtml(emp.division)}</div>
                    ${emp.nic ? `<div class="employee-card__nic">NIC: ****${this._escapeHtml(emp.nic.slice(-4))}</div>` : ''}
                </div>
                <div class="employee-card__action">
                    ${emp.is_attended
                        ? `<span class="badge badge--attended">&#10003; Checked In</span>`
                        : `<button class="btn btn--primary" onclick="CheckinPage.markAttendance(${emp.id}, this)">Mark Attendance</button>`
                    }
                </div>
            </div>
        `).join('');
    },

    async markAttendance(employeeId, buttonEl) {
        if (buttonEl) {
            buttonEl.disabled = true;
            buttonEl.textContent = 'Marking...';
        }

        try {
            SFX.init();
            const employee = await App.api(`/employees/${employeeId}/attend`, { method: 'POST' });

            // Update the card
            const card = document.querySelector(`.employee-card[data-id="${employeeId}"]`);
            if (card) {
                card.classList.add('employee-card--attended');
                const actionDiv = card.querySelector('.employee-card__action');
                if (actionDiv) {
                    actionDiv.innerHTML = `<span class="badge badge--attended">&#10003; Checked In</span>`;
                }
            }

            SFX.playSuccess();
            App.toast(`${employee.name} checked in successfully!`, 'success');

            // Add to recent checkins
            this.recentCheckins.unshift(employee);
            if (this.recentCheckins.length > 10) this.recentCheckins.pop();
            this._renderRecentCheckins();

            // Mini confetti
            Confetti.start(1500);

        } catch (err) {
            App.toast(err.message || 'Failed to mark attendance', 'error');
            if (buttonEl) {
                buttonEl.disabled = false;
                buttonEl.textContent = 'Mark Attendance';
            }
        }
    },

    _loadRecentCheckins() {
        // Load from current page state
        this._renderRecentCheckins();
    },

    _renderRecentCheckins() {
        const section = document.getElementById('recent-checkins-section');
        const list = document.getElementById('recent-checkins-list');
        if (!section || !list) return;

        if (this.recentCheckins.length === 0) {
            section.style.display = 'none';
            return;
        }

        section.style.display = 'block';
        list.innerHTML = this.recentCheckins.map((emp, i) => `
            <div class="recent-item" style="animation-delay: ${i * 0.05}s">
                <span class="recent-item__epf">${this._escapeHtml(emp.epf_no)}</span>
                <span class="recent-item__name">${this._escapeHtml(emp.name)}</span>
            </div>
        `).join('');
    },

    _escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
};

window.CheckinPage = CheckinPage;
