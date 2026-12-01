/**
 * CardDragger - A lightweight drag-and-drop library for vertical card lists
 * Extracted from Quick Comments v1.0
 * 
 * @version 1.0.0
 * @author Quick Comments Team
 * @license MIT
 */

class CardDragger {
    /**
     * Initialize CardDragger
     * @param {Object} options - Configuration options
     * @param {string} options.container - Container selector (required)
     * @param {string} options.cardSelector - Card selector (default: '.card')
     * @param {string} options.handleSelector - Drag handle selector (optional, if not provided, entire card is draggable)
     * @param {Function} options.onReorder - Callback when card order changes (oldIndex, newIndex, cardElement)
     * @param {Function} options.onDragStart - Callback when drag starts (index, cardElement)
     * @param {Function} options.onDragEnd - Callback when drag ends (index, cardElement)
     * @param {boolean} options.disabled - Disable dragging (default: false)
     */
    constructor(options = {}) {
        // Validate required options
        if (!options.container) {
            throw new Error('CardDragger: container option is required');
        }

        // Store options
        this.containerSelector = options.container;
        this.cardSelector = options.cardSelector || '.card';
        this.handleSelector = options.handleSelector || null;
        this.onReorder = options.onReorder || null;
        this.onDragStart = options.onDragStart || null;
        this.onDragEnd = options.onDragEnd || null;
        this.disabled = options.disabled || false;

        // Get container element
        this.container = document.querySelector(this.containerSelector);
        if (!this.container) {
            throw new Error(`CardDragger: Container not found: ${this.containerSelector}`);
        }

        // Internal state
        this.isDragging = false;
        this.draggedElement = null;
        this.placeholder = null;
        this.boundMouseMove = null;
        this.boundMouseUp = null;

        // Initialize
        this._init();
    }

    /**
     * Initialize drag-and-drop functionality
     * @private
     */
    _init() {
        if (this.disabled) return;

        // Attach event listeners to all cards
        this._attachCardListeners();

        // Use MutationObserver to handle dynamically added cards
        this.observer = new MutationObserver(() => {
            this._attachCardListeners();
        });

        this.observer.observe(this.container, {
            childList: true,
            subtree: false
        });
    }

    /**
     * Attach drag listeners to all cards
     * @private
     */
    _attachCardListeners() {
        const cards = this.container.querySelectorAll(this.cardSelector);
        
        cards.forEach(card => {
            // Skip if already initialized
            if (card.dataset.cardDraggerInit) return;
            card.dataset.cardDraggerInit = 'true';

            const dragTarget = this.handleSelector 
                ? card.querySelector(this.handleSelector)
                : card;

            if (!dragTarget) return;

            // Add cursor style
            dragTarget.style.cursor = 'grab';

            // Attach mousedown listener
            dragTarget.addEventListener('mousedown', (e) => this._onMouseDown(e, card));
        });
    }

    /**
     * Handle mousedown event
     * @private
     */
    _onMouseDown(e, card) {
        if (this.disabled || this.isDragging) return;

        // Prevent text selection
        e.preventDefault();

        this.isDragging = true;
        this.draggedElement = card;

        const startY = e.clientY;
        const rect = card.getBoundingClientRect();
        const offsetY = startY - rect.top;
        const originalIndex = Array.from(this.container.children).indexOf(card);

        // Apply dragging styles
        card.classList.add('dragging');
        card.style.position = 'fixed';
        card.style.left = rect.left + 'px';
        card.style.width = rect.width + 'px';
        card.style.zIndex = '1000';
        card.style.pointerEvents = 'none';

        // Update cursor
        if (this.handleSelector) {
            const handle = card.querySelector(this.handleSelector);
            if (handle) handle.style.cursor = 'grabbing';
        } else {
            card.style.cursor = 'grabbing';
        }

        // Create placeholder
        this.placeholder = document.createElement('div');
        this.placeholder.style.height = rect.height + 'px';
        this.placeholder.style.transition = 'none';
        this.placeholder.classList.add('drag-placeholder');
        card.parentNode.insertBefore(this.placeholder, card);

        let currentIndex = originalIndex;

        // Fire onDragStart callback
        if (this.onDragStart) {
            this.onDragStart(originalIndex, card);
        }

        // Mouse move handler
        this.boundMouseMove = (e) => {
            // Move card with cursor
            card.style.top = (e.clientY - offsetY) + 'px';

            // Get all cards except dragging one
            const cards = Array.from(this.container.querySelectorAll(`${this.cardSelector}:not(.dragging)`));

            // Find where to insert based on Y position
            let newIndex = -1;

            for (let i = 0; i < cards.length; i++) {
                const otherCard = cards[i];
                const cardRect = otherCard.getBoundingClientRect();
                const cardCenter = cardRect.top + cardRect.height / 2;

                if (e.clientY < cardCenter) {
                    newIndex = i;
                    break;
                }
            }

            // If no card found above, insert at end
            if (newIndex === -1) {
                newIndex = cards.length;
            }

            // Only reorder if position changed
            if (newIndex !== currentIndex) {
                currentIndex = newIndex;

                // Remove placeholder from current position
                if (this.placeholder.parentNode) {
                    this.placeholder.parentNode.removeChild(this.placeholder);
                }

                // Insert placeholder at new position
                if (newIndex >= cards.length) {
                    this.container.appendChild(this.placeholder);
                } else {
                    this.container.insertBefore(this.placeholder, cards[newIndex]);
                }
            }
        };

        // Mouse up handler
        this.boundMouseUp = (e) => {
            document.removeEventListener('mousemove', this.boundMouseMove);
            document.removeEventListener('mouseup', this.boundMouseUp);

            this.isDragging = false;

            // Reset card styling
            card.classList.remove('dragging');
            card.style.position = '';
            card.style.left = '';
            card.style.top = '';
            card.style.width = '';
            card.style.zIndex = '';
            card.style.pointerEvents = '';

            // Reset cursor
            if (this.handleSelector) {
                const handle = card.querySelector(this.handleSelector);
                if (handle) handle.style.cursor = 'grab';
            } else {
                card.style.cursor = 'grab';
            }

            // Insert dragged card at placeholder's position
            if (this.placeholder.parentNode) {
                this.placeholder.parentNode.insertBefore(card, this.placeholder);
                this.placeholder.parentNode.removeChild(this.placeholder);
            }

            // Calculate final index
            const finalIndex = Array.from(this.container.children).indexOf(card);

            // Fire callbacks
            if (this.onDragEnd) {
                this.onDragEnd(finalIndex, card);
            }

            if (finalIndex !== originalIndex && this.onReorder) {
                this.onReorder(originalIndex, finalIndex, card);
            }

            // Clean up
            this.draggedElement = null;
            this.placeholder = null;
            this.boundMouseMove = null;
            this.boundMouseUp = null;
        };

        // Attach move and up listeners
        document.addEventListener('mousemove', this.boundMouseMove);
        document.addEventListener('mouseup', this.boundMouseUp);
    }

    /**
     * Enable dragging
     */
    enable() {
        this.disabled = false;
        this._attachCardListeners();
    }

    /**
     * Disable dragging
     */
    disable() {
        this.disabled = true;
    }

    /**
     * Destroy the CardDragger instance and clean up
     */
    destroy() {
        // Remove event listeners
        if (this.boundMouseMove) {
            document.removeEventListener('mousemove', this.boundMouseMove);
        }
        if (this.boundMouseUp) {
            document.removeEventListener('mouseup', this.boundMouseUp);
        }

        // Disconnect observer
        if (this.observer) {
            this.observer.disconnect();
        }

        // Remove initialization markers
        const cards = this.container.querySelectorAll(this.cardSelector);
        cards.forEach(card => {
            delete card.dataset.cardDraggerInit;
        });

        // Clean up placeholder if exists
        if (this.placeholder && this.placeholder.parentNode) {
            this.placeholder.parentNode.removeChild(this.placeholder);
        }

        // Reset state
        this.isDragging = false;
        this.draggedElement = null;
        this.placeholder = null;
    }

    /**
     * Refresh card listeners (useful after manual DOM changes)
     */
    refresh() {
        this._attachCardListeners();
    }
}

// Export for different module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CardDragger;
}
if (typeof window !== 'undefined') {
    window.CardDragger = CardDragger;
}
