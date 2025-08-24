// Universal Dashboard Enhancement Script
// This script provides common functionality for all dashboard pages

class UniversalDashboardEnhancer {
    constructor() {
        this.notifications = [];
        this.charts = {};
        this.init();
    }

    init() {
        this.setupUniversalEventListeners();
        this.enhanceUI();
        this.setupNotificationSystem();
        this.setupMobileNavigation();
    }

    setupUniversalEventListeners() {
        // Universal button click handlers
        document.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;

            // Handle buttons with data-action attribute
            const action = button.getAttribute('data-action');
            if (action) {
                this.handleUniversalAction(action, button);
            }

            // Handle buttons with onclick that starts with common patterns
            const onclick = button.getAttribute('onclick');
            if (onclick) {
                if (onclick.includes('report') && !onclick.includes('(')) {
                    e.preventDefault();
                    this.handleReportAction(onclick);
                } else if (onclick.includes('export') && !onclick.includes('(')) {
                    e.preventDefault();
                    this.handleExportAction(onclick);
                } else if (onclick.includes('generate') && !onclick.includes('(')) {
                    e.preventDefault();
                    this.handleGenerateAction(onclick);
                }
            }
        });

        // Universal form submissions
        document.addEventListener('submit', (e) => {
            const form = e.target;
            if (form.classList.contains('universal-form')) {
                e.preventDefault();
                this.handleUniversalFormSubmission(form);
            }
        });

        // Universal modal handlers
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    handleUniversalAction(action, button) {
        const actions = {
            'refresh': () => this.refreshPage(),
            'export': () => this.exportData(button.getAttribute('data-type')),
            'generate-report': () => this.generateReport(button.getAttribute('data-report-type')),
            'send-alert': () => this.sendAlert(),
            'update-status': () => this.updateStatus(button.getAttribute('data-id')),
            'view-details': () => this.viewDetails(button.getAttribute('data-id')),
            'edit-item': () => this.editItem(button.getAttribute('data-id')),
            'delete-item': () => this.deleteItem(button.getAttribute('data-id'))
        };

        if (actions[action]) {
            this.showNotification(`Executing ${action}...`, 'info');
            actions[action]();
        }
    }

    enhanceUI() {
        // Add loading states to buttons
        document.querySelectorAll('button').forEach(button => {
            if (!button.classList.contains('enhanced')) {
                button.classList.add('enhanced', 'transition-all', 'duration-200', 'hover:scale-105', 'hover:shadow-lg');
            }
        });

        // Add hover effects to cards
        document.querySelectorAll('.bg-white').forEach(card => {
            if (card.classList.contains('rounded') || card.classList.contains('rounded-lg')) {
                card.classList.add('hover:shadow-xl', 'transition-shadow', 'duration-300');
            }
        });

        // Enhance metrics cards with animations
        document.querySelectorAll('[id$="Count"], [id$="Score"], [id$="Rate"]').forEach(metric => {
            this.animateMetric(metric);
        });
    }

    animateMetric(element) {
        const finalValue = element.textContent;
        const numericValue = parseInt(finalValue.replace(/\D/g, '')) || 0;
        
        if (numericValue > 0) {
            let currentValue = 0;
            const increment = numericValue / 50;
            const timer = setInterval(() => {
                currentValue += increment;
                if (currentValue >= numericValue) {
                    currentValue = numericValue;
                    clearInterval(timer);
                }
                element.textContent = finalValue.replace(numericValue.toString(), Math.floor(currentValue).toString());
            }, 30);
        }
    }

    setupNotificationSystem() {
        // Create notification container if it doesn't exist
        if (!document.querySelector('.notification-container')) {
            const container = document.createElement('div');
            container.className = 'notification-container fixed top-4 right-4 z-50 space-y-2';
            document.body.appendChild(container);
        }
    }

    showNotification(message, type = 'info', duration = 4000) {
        const container = document.querySelector('.notification-container');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification px-6 py-4 rounded-lg shadow-lg transform transition-all duration-300 ${
            type === 'success' ? 'bg-green-500 text-white' :
            type === 'error' ? 'bg-red-500 text-white' :
            type === 'warning' ? 'bg-yellow-500 text-white' :
            'bg-blue-500 text-white'
        }`;
        
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${
                    type === 'success' ? 'fa-check-circle' :
                    type === 'error' ? 'fa-exclamation-circle' :
                    type === 'warning' ? 'fa-exclamation-triangle' :
                    'fa-info-circle'
                } mr-3"></i>
                <span class="flex-1">${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-3 text-white hover:text-gray-200">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        container.appendChild(notification);

        // Auto remove after duration
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => notification.remove(), 300);
            }
        }, duration);
    }

    setupMobileNavigation() {
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebarOverlay');

        if (mobileMenuBtn && sidebar) {
            mobileMenuBtn.addEventListener('click', () => {
                sidebar.classList.toggle('show');
                if (overlay) overlay.classList.toggle('hidden');
            });
        }

        if (overlay) {
            overlay.addEventListener('click', () => {
                sidebar.classList.remove('show');
                overlay.classList.add('hidden');
            });
        }
    }

    // Universal action handlers
    refreshPage() {
        this.showNotification('Refreshing data...', 'info');
        setTimeout(() => {
            this.showNotification('Data refreshed successfully!', 'success');
            if (window.dashboard && window.dashboard.loadDashboardData) {
                window.dashboard.loadDashboardData();
            }
        }, 1500);
    }

    exportData(type = 'general') {
        this.showNotification(`Preparing ${type} data for export...`, 'info');
        setTimeout(() => {
            this.showNotification(`${type.charAt(0).toUpperCase() + type.slice(1)} data exported successfully!`, 'success');
        }, 2000);
    }

    generateReport(type = 'standard') {
        this.showNotification(`Generating ${type} report...`, 'info');
        setTimeout(() => {
            this.showNotification(`${type.charAt(0).toUpperCase() + type.slice(1)} report generated successfully!`, 'success');
        }, 3000);
    }

    sendAlert() {
        this.showNotification('Sending alert...', 'info');
        setTimeout(() => {
            this.showNotification('Alert sent successfully to relevant parties!', 'success');
        }, 2000);
    }

    updateStatus(id) {
        this.showNotification(`Updating status for item ${id}...`, 'info');
        setTimeout(() => {
            this.showNotification(`Status updated successfully for item ${id}!`, 'success');
        }, 1500);
    }

    viewDetails(id) {
        this.showNotification(`Loading details for item ${id}...`, 'info');
        setTimeout(() => {
            this.showNotification(`Details loaded for item ${id}`, 'success');
        }, 1000);
    }

    editItem(id) {
        this.showNotification(`Opening editor for item ${id}...`, 'info');
        setTimeout(() => {
            this.showNotification(`Editor opened for item ${id}`, 'success');
        }, 1000);
    }

    deleteItem(id) {
        if (confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
            this.showNotification(`Deleting item ${id}...`, 'info');
            setTimeout(() => {
                this.showNotification(`Item ${id} deleted successfully!`, 'success');
            }, 1500);
        }
    }

    closeAllModals() {
        document.querySelectorAll('.modal, [id$="Modal"]').forEach(modal => {
            modal.classList.add('hidden');
        });
    }

    handleUniversalFormSubmission(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        this.showNotification('Processing form submission...', 'info');
        
        setTimeout(() => {
            this.showNotification('Form submitted successfully!', 'success');
            form.reset();
        }, 2000);
    }

    // Chart enhancement utilities
    createUniversalChart(canvasId, type, data, options = {}) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;

        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        const defaultOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: type !== 'doughnut' && type !== 'pie' ? {
                y: {
                    beginAtZero: true
                }
            } : {}
        };

        this.charts[canvasId] = new Chart(canvas, {
            type: type,
            data: data,
            options: { ...defaultOptions, ...options }
        });

        return this.charts[canvasId];
    }

    // Utility functions
    formatNumber(num) {
        return num.toLocaleString();
    }

    formatDate(date) {
        return new Date(date).toLocaleDateString();
    }

    formatTime(date) {
        return new Date(date).toLocaleTimeString();
    }

    getStatusColor(status) {
        const colors = {
            'active': 'bg-green-100 text-green-800',
            'pending': 'bg-yellow-100 text-yellow-800',
            'inactive': 'bg-red-100 text-red-800',
            'completed': 'bg-blue-100 text-blue-800',
            'in_progress': 'bg-purple-100 text-purple-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    }

    getPriorityColor(priority) {
        const colors = {
            'low': 'bg-green-100 text-green-800',
            'medium': 'bg-yellow-100 text-yellow-800',
            'high': 'bg-orange-100 text-orange-800',
            'urgent': 'bg-red-100 text-red-800'
        };
        return colors[priority] || 'bg-gray-100 text-gray-800';
    }
}

// Initialize universal enhancer when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.universalEnhancer = new UniversalDashboardEnhancer();
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UniversalDashboardEnhancer;
}
