class RescueDashboard {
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
            name: 'Rescue User',
            role: 'rescue',
            email: 'rescue@drh.com',
            team: 'Emergency Response Team A'
        };
        
        // Update UI with user info
        document.getElementById('userName').textContent = 'Rescue Dashboard';
        document.getElementById('userAvatar').textContent = 'R';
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
            
            // Demo data for rescue dashboard
            const demoData = {
                success: true,
                metrics: {
                    activeMissions: 7,
                    teamMembers: 24,
                    peopleRescued: 156,
                    responseTime: 8.5
                },
                charts: {
                    missionTypes: {
                        labels: ['Search & Rescue', 'Medical Emergency', 'Fire Response', 'Water Rescue', 'Evacuation'],
                        data: [28, 35, 18, 12, 22]
                    },
                    responseMetrics: {
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                        data: [12.5, 10.2, 8.8, 9.5, 7.8, 8.5]
                    },
                    teamEfficiency: {
                        labels: ['Team Alpha', 'Team Beta', 'Team Gamma', 'Team Delta', 'Team Echo'],
                        data: [95, 88, 92, 85, 90]
                    }
                },
                alerts: [
                    {
                        id: 1,
                        type: 'urgent',
                        message: 'Multiple rescue operations active - all teams deployed',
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
                case 'emergency':
                    endpoint = '../api/rescue/emergencies.php';
                    break;
                case 'tasks':
                    endpoint = '../api/rescue/tasks.php';
                    break;
                case 'sos':
                    endpoint = '../api/rescue/sos.php';
                    break;
                case 'medical':
                    endpoint = '../api/rescue/medical.php';
                    break;
                case 'team':
                    endpoint = '../api/rescue/team.php';
                    break;
                case 'equipment':
                    endpoint = '../api/rescue/equipment.php';
                    break;
                case 'reports':
                    endpoint = '../api/rescue/reports.php';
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
        if (metrics.activeEmergencies !== undefined) {
            document.getElementById('activeEmergencies').textContent = metrics.activeEmergencies;
        }
        if (metrics.responseTime !== undefined) {
            document.getElementById('responseTime').textContent = metrics.responseTime;
        }
        if (metrics.rescuesCompleted !== undefined) {
            document.getElementById('rescuesCompleted').textContent = metrics.rescuesCompleted;
        }
        if (metrics.teamStatus !== undefined) {
            document.getElementById('teamStatus').textContent = metrics.teamStatus;
        }
    }

    initializeCharts(chartData) {
        // Response Times Chart
        const responseCtx = document.getElementById('responseChart');
        if (responseCtx && chartData.responseTimes) {
            if (this.charts.response) {
                this.charts.response.destroy();
            }
            
            this.charts.response = new Chart(responseCtx, {
                type: 'line',
                data: {
                    labels: chartData.responseTimes.labels,
                    datasets: [{
                        label: 'Response Time (minutes)',
                        data: chartData.responseTimes.data,
                        borderColor: '#dc2626',
                        backgroundColor: 'rgba(220, 38, 38, 0.1)',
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

        // Emergency Types Chart
        const emergencyCtx = document.getElementById('emergencyChart');
        if (emergencyCtx && chartData.emergencyTypes) {
            if (this.charts.emergency) {
                this.charts.emergency.destroy();
            }
            
            this.charts.emergency = new Chart(emergencyCtx, {
                type: 'doughnut',
                data: {
                    labels: chartData.emergencyTypes.labels,
                    datasets: [{
                        data: chartData.emergencyTypes.data,
                        backgroundColor: [
                            '#dc2626',
                            '#f59e0b',
                            '#059669',
                            '#1e40af',
                            '#7c3aed'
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

        // Analytics Chart (for reports section)
        const analyticsCtx = document.getElementById('analyticsChart');
        if (analyticsCtx && chartData.analytics) {
            if (this.charts.analytics) {
                this.charts.analytics.destroy();
            }
            
            this.charts.analytics = new Chart(analyticsCtx, {
                type: 'bar',
                data: {
                    labels: chartData.analytics.labels,
                    datasets: [{
                        label: 'Response Count',
                        data: chartData.analytics.data,
                        backgroundColor: '#1e40af'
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

        // Performance Metrics Chart
        const performanceCtx = document.getElementById('performanceChart');
        if (performanceCtx && chartData.performance) {
            if (this.charts.performance) {
                this.charts.performance.destroy();
            }
            
            this.charts.performance = new Chart(performanceCtx, {
                type: 'radar',
                data: {
                    labels: chartData.performance.labels,
                    datasets: [{
                        label: 'Performance Score',
                        data: chartData.performance.data,
                        borderColor: '#059669',
                        backgroundColor: 'rgba(5, 150, 105, 0.2)',
                        pointBackgroundColor: '#059669'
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
            case 'emergency':
                this.displayEmergencies(data);
                break;
            case 'tasks':
                this.displayTasks(data);
                break;
            case 'sos':
                this.displaySOSAlerts(data);
                break;
            case 'medical':
                this.displayMedicalRequests(data);
                break;
            case 'team':
                this.displayTeam(data);
                break;
            case 'equipment':
                this.displayEquipment(data);
                break;
        }
    }

    displayEmergencies(emergencies) {
        const container = document.getElementById('emergenciesList');
        if (!emergencies || emergencies.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No active emergencies</p>';
            return;
        }

        const emergenciesList = emergencies.map(emergency => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${emergency.title}</h4>
                        <p class="text-sm text-gray-600">${emergency.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Location: ${emergency.location}</span>
                            <span class="text-xs text-gray-500">Type: ${emergency.type}</span>
                            <span class="text-xs text-gray-500">Priority: ${emergency.priority}</span>
                        </div>
                        <div class="mt-2">
                            <span class="text-xs text-gray-500">Reported: ${new Date(emergency.reported_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${emergency.status}">${emergency.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-danger btn-sm" onclick="respondToEmergency(${emergency.id})">
                                <i class="fas fa-exclamation-triangle"></i>
                            </button>
                            <button class="btn-custom btn-outline btn-sm" onclick="viewEmergency(${emergency.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-success btn-sm" onclick="resolveEmergency(${emergency.id})">
                                <i class="fas fa-check"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = emergenciesList;
    }

    displayTasks(tasks) {
        const container = document.getElementById('tasksList');
        if (!tasks || tasks.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No tasks assigned</p>';
            return;
        }

        const tasksList = tasks.map(task => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${task.title}</h4>
                        <p class="text-sm text-gray-600">${task.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Location: ${task.location}</span>
                            <span class="text-xs text-gray-500">Due: ${new Date(task.due_date).toLocaleDateString()}</span>
                            <span class="text-xs text-gray-500">Priority: ${task.priority}</span>
                        </div>
                        <div class="mt-2">
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-primary h-2 rounded-full" style="width: ${task.progress}%"></div>
                            </div>
                            <span class="text-xs text-gray-500">${task.progress}% complete</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${task.status}">${task.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-outline btn-sm" onclick="viewTask(${task.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-primary btn-sm" onclick="updateTaskStatus(${task.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-custom btn-success btn-sm" onclick="completeTask(${task.id})">
                                <i class="fas fa-check"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = tasksList;
    }

    displaySOSAlerts(alerts) {
        const container = document.getElementById('sosAlerts');
        if (!alerts || alerts.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No active SOS alerts</p>';
            return;
        }

        const alertsList = alerts.map(alert => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">SOS Alert #${alert.id}</h4>
                        <p class="text-sm text-gray-600">${alert.message}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Location: ${alert.location}</span>
                            <span class="text-xs text-gray-500">Contact: ${alert.contact}</span>
                            <span class="text-xs text-gray-500">Time: ${new Date(alert.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${alert.status}">${alert.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-danger btn-sm" onclick="respondToSOS(${alert.id})">
                                <i class="fas fa-phone"></i>
                            </button>
                            <button class="btn-custom btn-success btn-sm" onclick="resolveSOS(${alert.id})">
                                <i class="fas fa-check"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = alertsList;
    }

    displayMedicalRequests(requests) {
        const container = document.getElementById('medicalRequests');
        if (!requests || requests.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No medical requests</p>';
            return;
        }

        const requestsList = requests.map(request => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${request.title}</h4>
                        <p class="text-sm text-gray-600">${request.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Location: ${request.location}</span>
                            <span class="text-xs text-gray-500">Type: ${request.medical_type}</span>
                            <span class="text-xs text-gray-500">Priority: ${request.priority}</span>
                        </div>
                        <div class="mt-2">
                            <span class="text-xs text-gray-500">Requested: ${new Date(request.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${request.status}">${request.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-primary btn-sm" onclick="respondToMedical(${request.id})">
                                <i class="fas fa-medkit"></i>
                            </button>
                            <button class="btn-custom btn-outline btn-sm" onclick="viewMedical(${request.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = requestsList;
    }

    displayTeam(team) {
        const membersContainer = document.getElementById('teamMembers');
        const communicationsContainer = document.getElementById('teamCommunications');

        if (team.members) {
            const membersList = team.members.map(member => `
                <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                    <div class="flex justify-between items-center">
                        <div>
                            <h4 class="font-semibold text-gray-900">${member.name}</h4>
                            <p class="text-sm text-gray-600">${member.role}</p>
                            <p class="text-xs text-gray-500">Status: ${member.status}</p>
                        </div>
                        <span class="status-badge status-${member.status}">${member.status}</span>
                    </div>
                </div>
            `).join('');
            membersContainer.innerHTML = membersList;
        }

        if (team.communications) {
            const communicationsList = team.communications.map(comm => `
                <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                    <div class="flex justify-between items-start">
                        <div>
                            <h4 class="font-semibold text-gray-900">${comm.subject}</h4>
                            <p class="text-sm text-gray-600">${comm.message}</p>
                            <div class="flex items-center mt-2 space-x-4">
                                <span class="text-xs text-gray-500">From: ${comm.sender}</span>
                                <span class="text-xs text-gray-500">Time: ${new Date(comm.sent_at).toLocaleString()}</span>
                            </div>
                        </div>
                        <span class="status-badge status-${comm.priority}">${comm.priority}</span>
                    </div>
                </div>
            `).join('');
            communicationsContainer.innerHTML = communicationsList;
        }
    }

    displayEquipment(equipment) {
        const container = document.getElementById('equipmentStatus');
        if (!equipment || equipment.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No equipment found</p>';
            return;
        }

        const equipmentList = equipment.map(item => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-center">
                    <div>
                        <h4 class="font-semibold text-gray-900">${item.name}</h4>
                        <p class="text-sm text-gray-600">${item.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Type: ${item.type}</span>
                            <span class="text-xs text-gray-500">Location: ${item.location}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${item.status}">${item.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-outline btn-sm" onclick="viewEquipment(${item.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-warning btn-sm" onclick="maintainEquipment(${item.id})">
                                <i class="fas fa-tools"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = equipmentList;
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
function respondToEmergency() {
    document.getElementById('emergencyResponseModal').classList.add('show');
}

function viewTasks() {
    dashboard.showSection('tasks');
}

function checkEquipment() {
    dashboard.showSection('equipment');
}

function coordinateTeam() {
    dashboard.showSection('team');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

async function submitEmergencyResponse() {
    const emergencyId = document.getElementById('emergencyId').value;
    const responseType = document.getElementById('responseType').value;
    const estimatedTime = document.getElementById('estimatedTime').value;
    const responseNotes = document.getElementById('responseNotes').value;

    if (!emergencyId || !responseType || !estimatedTime) {
        dashboard.showNotification('Please fill in all required fields', 'error');
        return;
    }

    try {
        const response = await fetch('../api/rescue/emergencies.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                emergency_id: emergencyId,
                response_type: responseType,
                estimated_time: estimatedTime,
                notes: responseNotes
            })
        });

        const data = await response.json();

        if (data.success) {
            dashboard.showNotification('Emergency response submitted successfully', 'success');
            closeModal('emergencyResponseModal');
            document.getElementById('emergencyResponseForm').reset();
            dashboard.loadSectionData('emergency');
        } else {
            dashboard.showNotification(data.message || 'Failed to submit emergency response', 'error');
        }
    } catch (error) {
        console.error('Submit emergency response error:', error);
        dashboard.showNotification('Failed to submit emergency response', 'error');
    }
}

function refreshEmergencies() {
    dashboard.loadSectionData('emergency');
}

function updateTaskStatus() {
    // Implementation for updating task status
    dashboard.showNotification('Task status update feature coming soon', 'info');
}

function respondToMedical() {
    // Implementation for responding to medical requests
    dashboard.showNotification('Medical response feature coming soon', 'info');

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
const dashboard = new RescueDashboard();
