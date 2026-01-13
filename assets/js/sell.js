/* =========================================
   SELL PAGE LOGIC
   Real Firebase Integration
   ========================================= */

import { fetchSubjects } from './services/subjects.service.js';
import { createListing } from './services/listings.service.js';
import { getCurrentUserCached, isAuthenticated } from './services/auth.service.js';
import { auth } from './firebase-config.js';
import { formatCurrency } from './utils.js';

class SellPage {
    constructor() {
        this.form = document.getElementById('sell-form');

        // Inputs
        this.titleInput = document.getElementById('title');
        this.descriptionInput = document.getElementById('description');
        this.priceInput = document.getElementById('price');
        this.categoryInput = document.getElementById('category');
        this.typeInput = document.getElementById('type');
        this.fileInput = null;
        this.selectedFile = null;

        // Constraints (in INR)
        this.constraints = {
            'Book': { min: 50, max: 5000 },
            'Note': { min: 0, max: 500 },
            'PDF': { min: 20, max: 300 }
        };

        if (this.form) {
            this.init();
        }
    }

    async init() {
        // Check authentication
        const user = getCurrentUserCached();
        if (!user) {
            window.location.href = 'login.html';
            return;
        }

        await this.populateSubjects();
        this.setupListeners();
        this.updatePreview();

        // Entrance Animation
        gsap.from(".form-section", {
            x: -30,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out"
        });

        gsap.from(".preview-section", {
            x: 30,
            opacity: 0,
            duration: 0.8,
            delay: 0.2,
            ease: "power2.out"
        });
    }

    async populateSubjects() {
        try {
            const subjects = await fetchSubjects();
            this.categoryInput.innerHTML = '<option value="">Select Subject</option>';

            subjects.forEach(subject => {
                const option = document.createElement('option');
                option.value = subject.name;
                option.textContent = subject.name;
                this.categoryInput.appendChild(option);
            });
        } catch (error) {
            console.error('Failed to load subjects:', error);
            // Fallback: show error message
            this.categoryInput.innerHTML = '<option value="">Failed to load subjects</option>';
        }
    }

    setupListeners() {
        const inputs = [this.titleInput, this.priceInput, this.categoryInput, this.typeInput];
        inputs.forEach(input => {
            if (input) {
                input.addEventListener('input', () => this.updatePreview());
                input.addEventListener('change', () => this.updatePreview());
            }
        });

        // Price Guard
        if (this.priceInput) {
            this.priceInput.addEventListener('blur', () => this.validatePrice());
        }
        if (this.typeInput) {
            this.typeInput.addEventListener('change', () => this.validatePrice());
        }

        // File Drop Logic
        const dropZone = document.getElementById('drop-zone');
        if (dropZone) {
            dropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                dropZone.classList.add('drag-active');
            });
            dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-active'));
            dropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropZone.classList.remove('drag-active');
                this.handleFileSelect(e.dataTransfer.files[0], dropZone);
            });

            // Click to upload
            dropZone.addEventListener('click', () => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*,.pdf';
                input.onchange = (e) => {
                    if (e.target.files[0]) {
                        this.handleFileSelect(e.target.files[0], dropZone);
                    }
                };
                input.click();
            });
        }

        // Submit
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitItem();
        });
    }

    handleFileSelect(file, dropZone) {
        if (file.size > 5 * 1024 * 1024) {
            alert('File too large. Max 5MB allowed.');
            return;
        }

        this.selectedFile = file;
        dropZone.querySelector('p').textContent = `✓ ${file.name}`;
        dropZone.style.borderColor = 'var(--color-accent-1)';

        // Update preview image if it's an image
        if (file.type.startsWith('image/')) {
            const previewImg = document.querySelector('.preview-img');
            if (previewImg) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    previewImg.innerHTML = `<img src="${e.target.result}" style="width:100%; height:100%; object-fit:cover;">`;
                };
                reader.readAsDataURL(file);
            }
        }
    }

    validatePrice() {
        const type = this.typeInput?.value || 'Book';
        const range = this.constraints[type] || { min: 0, max: 10000 };
        let val = parseFloat(this.priceInput?.value || 0);

        if (isNaN(val)) val = 0;
        if (val < range.min) val = range.min;
        if (val > range.max) val = range.max;

        if (this.priceInput) {
            this.priceInput.value = val;
        }
        this.updatePreview();

        const hint = document.getElementById('price-hint');
        if (hint) {
            hint.innerHTML = `<i class="fas fa-info-circle"></i> Allowed: ${formatCurrency(range.min)} - ${formatCurrency(range.max)}`;
        }
    }

    updatePreview() {
        const title = this.titleInput?.value || "Item Title";
        const price = this.priceInput?.value ? formatCurrency(this.priceInput.value) : "₹0";
        const type = this.typeInput?.value || "Book";
        const category = this.categoryInput?.value || "Subject";

        const prevTitle = document.getElementById('prev-title');
        const prevPrice = document.getElementById('prev-price');
        const prevMeta = document.getElementById('prev-meta');

        if (prevTitle) prevTitle.textContent = title;
        if (prevPrice) prevPrice.textContent = price;
        if (prevMeta) prevMeta.textContent = `${type} • ${category}`;
    }

    async submitItem() {
        const user = getCurrentUserCached();
        if (!user) {
            window.location.href = 'login.html';
            return;
        }

        const btn = this.form.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;

        // Validation
        if (!this.titleInput?.value?.trim()) {
            alert('Please enter a title');
            return;
        }
        if (!this.categoryInput?.value) {
            alert('Please select a subject');
            return;
        }

        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publishing...';
        btn.disabled = true;

        try {
            await createListing({
                sellerId: user.uid,
                title: this.titleInput.value,
                description: this.descriptionInput?.value || '',
                type: this.typeInput.value,
                subject: this.categoryInput.value,
                price: parseFloat(this.priceInput.value),
                imageFile: this.selectedFile
            });

            btn.innerHTML = '<i class="fas fa-check"></i> Success!';
            btn.style.background = 'var(--color-accent-1)';

            gsap.to(btn, { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1 });

            setTimeout(() => {
                window.location.href = 'profile.html';
            }, 1200);

        } catch (error) {
            console.error('Error publishing listing:', error);
            alert('Failed to publish: ' + error.message);
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    }
}

new SellPage();
