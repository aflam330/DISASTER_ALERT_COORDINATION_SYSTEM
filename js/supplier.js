class SupplierDashboard {
    constructor() {
        this.currentUser = null;
        this.charts = {};
        this.init();
        this.initMobileSidebar();
    }

    async init() {
        await this.checkAuth();
        this.setupEventListeners();
        this.loadDashboardData();
        this.setupNavigation();
        this.startAutoRefresh();
    }

    async checkAuth() {
        // Demo mode - no authentication required
        this.currentUser = {
            name: 'Supplier User',
            role: 'supplier',
            email: 'supplier@drh.com',
            company: 'Emergency Supplies Co.'
        };
        
        // Update UI with user info
        document.getElementById('userName').textContent = 'Supplier Dashboard';
        document.getElementById('userAvatar').textContent = 'S';
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.sidebar-nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.showSection(section);
            });
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.logout();
        });

        // Emergency alert close
        document.getElementById('closeAlert').addEventListener('click', () => {
            document.getElementById('emergencyAlert').classList.add('hidden');
        });

        // Notifications
        document.getElementById('notificationsBtn').addEventListener('click', () => {
            this.showNotifications();
        });

        // Auto-refresh every 30 seconds
        setInterval(() => {
            this.loadDashboardData();
        }, 30000);
    }

    setupNavigation() {
        // Highlight active section
        const currentSection = window.location.hash.slice(1) || 'dashboard';
        this.showSection(currentSection);
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.add('hidden');
        });

        // Remove active class from all nav items
        document.querySelectorAll('.sidebar-nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected section
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.remove('hidden');
            targetSection.classList.add('active');
        }

        // Add active class to nav item
        const activeNavItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    async loadDashboardData() {
        try {
            this.showLoading(true);
            
            // Demo data for supplier dashboard
            const demoData = {
                success: true,
                metrics: {
                    activeOrders: 12,
                    totalRevenue: 145000,
                    deliveryRate: 96,
                    customerSatisfaction: 4.8
                },
                charts: {
                    orderTrends: {
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                        data: [18500, 22300, 19800, 25600, 28200, 32100]
                    },
                    productCategories: {
                        labels: ['Medical Supplies', 'Emergency Food', 'Safety Equipment', 'Communication Devices', 'Shelter Materials'],
                        data: [35000, 28000, 22000, 18000, 15000]
                    },
                    deliveryMetrics: {
                        labels: ['On Time', 'Early', 'Delayed', 'Cancelled'],
                        data: [78, 18, 3, 1]
                    }
                },
                alerts: [
                    {
                        id: 1,
                        type: 'warning',
                        message: 'High demand for medical supplies - consider increasing inventory',
                        timestamp: new Date().toISOString()
                    }
                ]
            };
            
            this.updateMetrics(demoData.metrics);
            this.initializeCharts(demoData.charts);
            this.checkEmergencyAlerts(demoData.alerts);
            
        } catch (error) {
            console.error('Dashboard data error:', error);
            this.showNotification('Failed to load dashboard data', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async loadSectionData(sectionName) {
        try {
            this.showLoading(true);
            
            let endpoint = '';
            switch (sectionName) {
                case 'requests':
                    endpoint = '../api/supplier/requests.php';
                    break;
                case 'inventory':
                    endpoint = '../api/supplier/inventory.php';
                    break;
                case 'fulfillment':
                    endpoint = '../api/supplier/fulfillment.php';
                    break;
                case 'orders':
                    endpoint = '../api/supplier/orders.php';
                    break;
                case 'delivery':
                    endpoint = '../api/supplier/delivery.php';
                    break;
                case 'reports':
                    endpoint = '../api/supplier/reports.php';
                    break;
                case 'communications':
                    endpoint = '../api/supplier/communications.php';
                    break;
                default:
                    return;
            }

            const response = await fetch(endpoint, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (!response.ok) {
                throw new Error(`Failed to load ${sectionName} data`);
            }

            const data = await response.json();
            
            if (data.success) {
                this.displaySectionData(sectionName, data.data);
            } else {
                this.showNotification(data.message || `Failed to load ${sectionName} data`, 'error');
            }
        } catch (error) {
            console.error(`${sectionName} data error:`, error);
            this.showNotification(`Failed to load ${sectionName} data`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    updateMetrics(metrics) {
        if (metrics.pendingRequests !== undefined) {
            document.getElementById('pendingRequests').textContent = metrics.pendingRequests;
        }
        if (metrics.inventoryItems !== undefined) {
            document.getElementById('inventoryItems').textContent = metrics.inventoryItems;
        }
        if (metrics.fulfilledOrders !== undefined) {
            document.getElementById('fulfilledOrders').textContent = metrics.fulfilledOrders;
        }
        if (metrics.deliveryTime !== undefined) {
            document.getElementById('deliveryTime').textContent = metrics.deliveryTime;
        }
    }

    initializeCharts(chartData) {
        // Request Trends Chart
        const requestCtx = document.getElementById('requestChart');
        if (requestCtx && chartData.requestTrends) {
            if (this.charts.request) {
                this.charts.request.destroy();
            }
            
            this.charts.request = new Chart(requestCtx, {
                type: 'line',
                data: {
                    labels: chartData.requestTrends.labels,
                    datasets: [{
                        label: 'Requests',
                        data: chartData.requestTrends.data,
                        borderColor: '#1e40af',
                        backgroundColor: 'rgba(30, 64, 175, 0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }

        // Inventory Levels Chart
        const inventoryCtx = document.getElementById('inventoryChart');
        if (inventoryCtx && chartData.inventoryLevels) {
            if (this.charts.inventory) {
                this.charts.inventory.destroy();
            }
            
            this.charts.inventory = new Chart(inventoryCtx, {
                type: 'bar',
                data: {
                    labels: chartData.inventoryLevels.labels,
                    datasets: [{
                        label: 'Stock Level',
                        data: chartData.inventoryLevels.data,
                        backgroundColor: '#059669'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }

        // Fulfillment Analytics Chart (for reports section)
        const fulfillmentCtx = document.getElementById('fulfillmentChart');
        if (fulfillmentCtx && chartData.fulfillmentAnalytics) {
            if (this.charts.fulfillment) {
                this.charts.fulfillment.destroy();
            }
            
            this.charts.fulfillment = new Chart(fulfillmentCtx, {
                type: 'doughnut',
                data: {
                    labels: chartData.fulfillmentAnalytics.labels,
                    datasets: [{
                        data: chartData.fulfillmentAnalytics.data,
                        backgroundColor: [
                            '#059669',
                            '#f59e0b',
                            '#dc2626',
                            '#6b7280'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }

        // Inventory Analytics Chart
        const inventoryAnalyticsCtx = document.getElementById('inventoryAnalyticsChart');
        if (inventoryAnalyticsCtx && chartData.inventoryAnalytics) {
            if (this.charts.inventoryAnalytics) {
                this.charts.inventoryAnalytics.destroy();
            }
            
            this.charts.inventoryAnalytics = new Chart(inventoryAnalyticsCtx, {
                type: 'radar',
                data: {
                    labels: chartData.inventoryAnalytics.labels,
                    datasets: [{
                        label: 'Inventory Score',
                        data: chartData.inventoryAnalytics.data,
                        borderColor: '#7c3aed',
                        backgroundColor: 'rgba(124, 58, 237, 0.2)',
                        pointBackgroundColor: '#7c3aed'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        r: {
                            beginAtZero: true,
                            max: 100
                        }
                    }
                }
            });
        }
    }

    displaySectionData(sectionName, data) {
        switch (sectionName) {
            case 'requests':
                this.displayRequests(data);
                break;
            case 'inventory':
                this.displayInventory(data);
                break;
            case 'fulfillment':
                this.displayFulfillment(data);
                break;
            case 'orders':
                this.displayOrders(data);
                break;
            case 'delivery':
                this.displayDelivery(data);
                break;
            case 'communications':
                this.displayCommunications(data);
                break;
        }
    }

    displayRequests(requests) {
        const container = document.getElementById('requestsList');
        if (!requests || requests.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No pending requests</p>';
            return;
        }

        const requestsList = requests.map(request => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${request.title}</h4>
                        <p class="text-sm text-gray-600">${request.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Requested by: ${request.requester}</span>
                            <span class="text-xs text-gray-500">Quantity: ${request.quantity}</span>
                            <span class="text-xs text-gray-500">Priority: ${request.priority}</span>
                        </div>
                        <div class="mt-2">
                            <span class="text-xs text-gray-500">Requested: ${new Date(request.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${request.status}">${request.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-primary btn-sm" onclick="processRequest(${request.id})">
                                <i class="fas fa-check"></i>
                            </button>
                            <button class="btn-custom btn-outline btn-sm" onclick="viewRequest(${request.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-warning btn-sm" onclick="modifyRequest(${request.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = requestsList;
    }

    displayInventory(inventory) {
        const container = document.getElementById('inventoryList');
        if (!inventory || inventory.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No inventory items found</p>';
            return;
        }

        const table = `
            <table class="custom-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Category</th>
                        <th>Stock Level</th>
                        <th>Unit Price</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${inventory.map(item => `
                        <tr>
                            <td>${item.name}</td>
                            <td>${item.category}</td>
                            <td>${item.stock_level}</td>
                            <td>$${item.unit_price}</td>
                            <td>
                                <span class="status-badge status-${item.status}">${item.status}</span>
                            </td>
                            <td>
                                <button class="btn-custom btn-outline btn-sm" onclick="viewInventory(${item.id})">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn-custom btn-primary btn-sm" onclick="editInventory(${item.id})">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn-custom btn-warning btn-sm" onclick="restockInventory(${item.id})">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        container.innerHTML = table;
    }

    displayFulfillment(fulfillments) {
        const container = document.getElementById('fulfillmentList');
        if (!fulfillments || fulfillments.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No active fulfillments</p>';
            return;
        }

        const fulfillmentsList = fulfillments.map(fulfillment => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">Order #${fulfillment.order_id}</h4>
                        <p class="text-sm text-gray-600">${fulfillment.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Customer: ${fulfillment.customer}</span>
                            <span class="text-xs text-gray-500">Items: ${fulfillment.item_count}</span>
                            <span class="text-xs text-gray-500">Total: $${fulfillment.total_amount}</span>
                        </div>
                        <div class="mt-2">
                            <span class="text-xs text-gray-500">Ordered: ${new Date(fulfillment.ordered_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${fulfillment.status}">${fulfillment.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-success btn-sm" onclick="completeFulfillment(${fulfillment.id})">
                                <i class="fas fa-check"></i>
                            </button>
                            <button class="btn-custom btn-outline btn-sm" onclick="viewFulfillment(${fulfillment.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-primary btn-sm" onclick="shipFulfillment(${fulfillment.id})">
                                <i class="fas fa-truck"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = fulfillmentsList;
    }

    displayOrders(orders) {
        const container = document.getElementById('ordersList');
        if (!orders || orders.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No orders found</p>';
            return;
        }

        const ordersList = orders.map(order => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">Order #${order.id}</h4>
                        <p class="text-sm text-gray-600">${order.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Customer: ${order.customer}</span>
                            <span class="text-xs text-gray-500">Items: ${order.item_count}</span>
                            <span class="text-xs text-gray-500">Total: $${order.total_amount}</span>
                        </div>
                        <div class="mt-2">
                            <span class="text-xs text-gray-500">Ordered: ${new Date(order.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${order.status}">${order.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-outline btn-sm" onclick="viewOrder(${order.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-primary btn-sm" onclick="processOrder(${order.id})">
                                <i class="fas fa-cog"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = ordersList;
    }

    displayDelivery(deliveries) {
        const container = document.getElementById('deliveryList');
        if (!deliveries || deliveries.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No active deliveries</p>';
            return;
        }

        const deliveriesList = deliveries.map(delivery => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">Delivery #${delivery.id}</h4>
                        <p class="text-sm text-gray-600">${delivery.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Destination: ${delivery.destination}</span>
                            <span class="text-xs text-gray-500">Driver: ${delivery.driver}</span>
                            <span class="text-xs text-gray-500">ETA: ${delivery.eta}</span>
                        </div>
                        <div class="mt-2">
                            <span class="text-xs text-gray-500">Shipped: ${new Date(delivery.shipped_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${delivery.status}">${delivery.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-outline btn-sm" onclick="viewDelivery(${delivery.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-success btn-sm" onclick="completeDelivery(${delivery.id})">
                                <i class="fas fa-check"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = deliveriesList;
    }

    displayCommunications(messages) {
        const container = document.getElementById('messagesList');
        if (!messages || messages.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No messages</p>';
            return;
        }

        const messagesList = messages.map(message => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${message.subject}</h4>
                        <p class="text-sm text-gray-600">${message.content}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">From: ${message.sender}</span>
                            <span class="text-xs text-gray-500">Date: ${new Date(message.sent_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <span class="status-badge status-${message.status}">${message.status}</span>
                </div>
            </div>
        `).join('');

        container.innerHTML = messagesList;
    }

    checkEmergencyAlerts(alerts) {
        if (alerts && alerts.length > 0) {
            const alert = alerts[0]; // Show most recent alert
            document.getElementById('alertMessage').textContent = alert.message;
            document.getElementById('emergencyAlert').classList.remove('hidden');
        }
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.remove('hidden');
        } else {
            overlay.classList.add('hidden');
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    logout() {
        window.location.href = '../index.html';
    }

    startAutoRefresh() {
        // Refresh dashboard data every 30 seconds
        setInterval(() => {
            this.loadDashboardData();
        }, 30000);
    }
}

// Global functions for button actions
function viewRequests() {
    dashboard.showSection('requests');
}

function manageInventory() {
    dashboard.showSection('inventory');
}

function trackDeliveries() {
    dashboard.showSection('delivery');
}

function generateReports() {
    dashboard.showSection('reports');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

async function submitRequestAction() {
    const requestId = document.getElementById('requestId').value;
    const action = document.getElementById('action').value;
    const quantity = document.getElementById('quantity').value;
    const deliveryTime = document.getElementById('deliveryTime').value;
    const notes = document.getElementById('requestNotes').value;

    if (!requestId || !action) {
        dashboard.showNotification('Please fill in all required fields', 'error');
        return;
    }

    try {
        const response = await fetch('../api/supplier/requests.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                request_id: requestId,
                action,
                quantity,
                delivery_time: deliveryTime,
                notes
            })
        });

        const data = await response.json();

        if (data.success) {
            dashboard.showNotification('Request action submitted successfully', 'success');
            closeModal('requestModal');
            document.getElementById('requestForm').reset();
            dashboard.loadSectionData('requests');
        } else {
            dashboard.showNotification(data.message || 'Failed to submit request action', 'error');
        }
    } catch (error) {
        console.error('Submit request action error:', error);
        dashboard.showNotification('Failed to submit request action', 'error');
    }
}

function refreshRequests() {
    dashboard.loadSectionData('requests');
}

function addInventoryItem() {
    // Implementation for adding inventory item
    dashboard.showNotification('Add inventory item feature coming soon', 'info');
}

function processFulfillment() {
    // Implementation for processing fulfillment
    dashboard.showNotification('Process fulfillment feature coming soon', 'info');
}

function sendMessage() {
    // Implementation for sending message
    dashboard.showNotification('Send message feature coming soon', 'info');

    initMobileSidebar() {
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const closeSidebarBtn = document.getElementById('closeSidebarBtn');
        const sidebar = document.getElementById('sidebar');
        const sidebarOverlay = document.getElementById('sidebarOverlay');

        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                sidebar.classList.add('show');
                sidebarOverlay.classList.remove('hidden');
                document.body.style.overflow = 'hidden';
            });
        }

        if (closeSidebarBtn) {
            closeSidebarBtn.addEventListener('click', () => {
                this.closeMobileSidebar();
            });
        }

        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', () => {
                this.closeMobileSidebar();
            });
        }

        // Close sidebar when clicking on navigation items on mobile
        document.querySelectorAll('.sidebar-nav-item').forEach(item => {
            item.addEventListener('click', () => {
                if (window.innerWidth < 1024) {
                    this.closeMobileSidebar();
                }
            });
        });
    }

    closeMobileSidebar() {
        const sidebar = document.getElementById('sidebar');
        const sidebarOverlay = document.getElementById('sidebarOverlay');
        
        if (sidebar) {
            sidebar.classList.remove('show');
        }
        if (sidebarOverlay) {
            sidebarOverlay.classList.add('hidden');
        }
        document.body.style.overflow = '';
    }

}

// Initialize dashboard
const dashboard = new SupplierDashboard();
