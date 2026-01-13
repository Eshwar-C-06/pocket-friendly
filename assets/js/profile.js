/* =========================================
   PROFILE PAGE LOGIC
   Real Firebase Integration
   ========================================= */

import { getCurrentUserCached, logoutUser, onAuthChange } from './services/auth.service.js';
import { fetchUserListings, markListingAsSold, deleteListing } from './services/listings.service.js';
import { getBadgeForScore } from './services/score.service.js';
import { formatCurrency } from './utils.js';

class ProfilePage {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        // Check auth state
        this.currentUser = getCurrentUserCached();

        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }

        this.renderUserInfo();
        await this.renderUserListings();
        this.setupLogout();

        // Animations
        gsap.from(".profile-header", {
            y: -30,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out"
        });

        gsap.from(".stats-grid", {
            y: 20,
            opacity: 0,
            duration: 0.8,
            delay: 0.2,
            ease: "power2.out"
        });

        gsap.from(".listings-section", {
            y: 30,
            opacity: 0,
            duration: 0.8,
            delay: 0.4,
            ease: "power2.out"
        });
    }

    renderUserInfo() {
        const user = this.currentUser;

        const nameEl = document.getElementById('p-name');
        const uniEl = document.getElementById('p-uni');
        const scoreEl = document.getElementById('p-score');
        const avatarEl = document.getElementById('p-avatar');
        const badgeEl = document.getElementById('p-badge');

        if (nameEl) nameEl.textContent = user.name || 'Student';
        if (uniEl) uniEl.textContent = user.university || 'University';
        if (scoreEl) scoreEl.textContent = user.contributionScore || 0;

        if (avatarEl) {
            if (user.avatar && user.avatar.startsWith('http')) {
                avatarEl.src = user.avatar;
            } else {
                avatarEl.src = `https://api.dicebear.com/7.x/notionists/svg?seed=${user.name}`;
            }
        }

        // Display badge based on score
        const badge = getBadgeForScore(user.contributionScore || 0);
        if (badgeEl) {
            badgeEl.textContent = `${badge.emoji} ${badge.name}`;
        }
    }

    async renderUserListings() {
        const container = document.getElementById('items-grid');
        if (!container) return;

        container.innerHTML = '<p style="color: var(--color-text-secondary);">Loading your listings...</p>';

        try {
            const listings = await fetchUserListings(this.currentUser.uid);

            container.innerHTML = '';

            if (listings.length === 0) {
                container.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                        <p style="color: var(--color-text-secondary); margin-bottom: 20px;">You haven't listed any items yet.</p>
                        <a href="sell.html" class="btn btn-primary">Create Your First Listing</a>
                    </div>
                `;
                return;
            }

            // Update listing count in stats
            const listingCountEl = document.getElementById('p-listings-count');
            if (listingCountEl) {
                listingCountEl.textContent = listings.length;
            }

            listings.forEach(item => {
                const card = this.createItemCard(item);
                container.appendChild(card);
            });

        } catch (error) {
            console.error('Failed to load listings:', error);
            container.innerHTML = '<p style="color: var(--color-accent-3);">Failed to load listings.</p>';
        }
    }

    createItemCard(item) {
        const div = document.createElement('div');
        div.className = 'card item-card';

        const statusBadge = item.status === 'Sold'
            ? '<span style="background: rgba(16, 185, 129, 0.2); color: #10b981; padding: 4px 12px; border-radius: 12px; font-size: 0.75rem;">SOLD</span>'
            : '<span style="background: rgba(118, 120, 237, 0.2); color: var(--color-secondary); padding: 4px 12px; border-radius: 12px; font-size: 0.75rem;">Available</span>';

        div.innerHTML = `
            <div class="card-img" style="height:180px; background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); margin:-32px -32px 20px -32px; border-radius: var(--radius-lg) var(--radius-lg) 0 0; overflow: hidden;">
                ${item.imageUrl ? `<img src="${item.imageUrl}" style="width:100%; height:100%; object-fit:cover;">` : ''}
            </div>
            <div class="card-body">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <span style="font-size:0.85rem; color:var(--color-accent-1); font-weight: 600;">${item.subject}</span>
                    ${statusBadge}
                </div>
                <h4 style="font-size:1.05rem; margin: 10px 0; min-height: 45px;">${item.title}</h4>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 16px;">
                    <span style="font-weight:700; color:var(--color-accent-2); font-size: 1.15rem;">${formatCurrency(item.price)}</span>
                    <span style="font-size:0.85rem; color:var(--color-text-secondary);">${item.type}</span>
                </div>
                ${item.status === 'Available' ? `
                    <button class="btn btn-outline mark-sold-btn" data-id="${item.id}" style="width: 100%; margin-top: 16px; padding: 8px 16px; font-size: 0.85rem;">
                        Mark as Sold
                    </button>
                ` : ''}
            </div>
        `;

        // Add mark as sold handler
        const soldBtn = div.querySelector('.mark-sold-btn');
        if (soldBtn) {
            soldBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                await this.handleMarkAsSold(item.id, soldBtn);
            });
        }

        return div;
    }

    async handleMarkAsSold(listingId, btn) {
        const originalText = btn.textContent;
        btn.textContent = 'Processing...';
        btn.disabled = true;

        try {
            await markListingAsSold(listingId, this.currentUser.uid);

            // Refresh listings
            await this.renderUserListings();

            // Update local user score
            this.currentUser = getCurrentUserCached();
            this.renderUserInfo();

        } catch (error) {
            console.error('Failed to mark as sold:', error);
            btn.textContent = originalText;
            btn.disabled = false;
        }
    }

    setupLogout() {
        const logoutBtn = document.querySelector('[data-logout]');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                await logoutUser();
                window.location.href = 'login.html';
            });
        }
    }
}

new ProfilePage();
