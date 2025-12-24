/**
 * StockFlow - Toast Notification System
 */

class ToastManager {
    constructor(containerId = 'toast-container') {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Toast container with ID '${containerId}' not found`);
        }
        this.toastCount = 0;
    }

    /**
     * Show toast notification
     */
    show(message, type = 'info', duration = CONFIG.TOAST.DURATION) {
        if (!this.container) return;

        const toastId = `toast-${++this.toastCount}`;
        const toast = this.createToast(toastId, message, type);

        this.container.appendChild(toast);

        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);

        // Auto dismiss
        if (duration > 0) {
            setTimeout(() => this.dismiss(toastId), duration);
        }

        return toastId;
    }

    /**
     * Create toast element
     */
    createToast(id, message, type) {
        const toast = document.createElement('div');
        toast.id = id;
        toast.className = `toast toast-${type} slide-in-right`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'assertive');
        toast.setAttribute('aria-atomic', 'true');

        const icon = this.getIcon(type);
        const title = this.getTitle(type);
        const bgClass = this.getBackgroundClass(type);

        toast.innerHTML = `
            <div class="toast-header ${bgClass} text-white">
                <i class="${icon} me-2"></i>
                <strong class="me-auto">${title}</strong>
                <button type="button" class="btn-close btn-close-white" onclick="toast.dismiss('${id}')">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        `;

        return toast;
    }

    /**
     * Dismiss toast
     */
    dismiss(toastId) {
        const toastElement = document.getElementById(toastId);
        if (toastElement) {
            toastElement.classList.remove('show');
            toastElement.classList.add('hiding');
            setTimeout(() => toastElement.remove(), 300);
        }
    }

    /**
     * Get icon for toast type
     */
    getIcon(type) {
        const icons = {
            success: 'ti ti-check',
            error: 'ti ti-alert-circle',
            warning: 'ti ti-alert-triangle',
            info: 'ti ti-info-circle',
        };
        return icons[type] || icons.info;
    }

    /**
     * Get title for toast type
     */
    getTitle(type) {
        const titles = {
            success: 'Success',
            error: 'Error',
            warning: 'Warning',
            info: 'Info',
        };
        return titles[type] || 'Notification';
    }

    /**
     * Get background class for toast type
     */
    getBackgroundClass(type) {
        const classes = {
            success: 'bg-success',
            error: 'bg-danger',
            warning: 'bg-warning',
            info: 'bg-info',
        };
        return classes[type] || 'bg-primary';
    }

    /**
     * Convenience methods
     */
    success(message, duration) {
        return this.show(message, 'success', duration);
    }

    error(message, duration) {
        return this.show(message, 'error', duration);
    }

    warning(message, duration) {
        return this.show(message, 'warning', duration);
    }

    info(message, duration) {
        return this.show(message, 'info', duration);
    }

    /**
     * Clear all toasts
     */
    clearAll() {
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
}

// Create global toast instance
const toast = new ToastManager();
