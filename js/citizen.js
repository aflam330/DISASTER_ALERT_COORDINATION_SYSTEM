class CitizenDashboard {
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
            name: 'Citizen User',
            role: 'citizen',
            email: 'citizen@drh.com',
            phone: '+1234567890'
        };
        
        // Update UI with user info
        document.getElementById('userName').textContent = 'Citizen Dashboard';
        document.getElementById('userAvatar').textContent = 'C';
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
            
            // Demo data for citizen dashboard
            const demoData = {
                success: true,
                metrics: {
                    activeAlerts: 3,
                    reportedIncidents: 2,
                    safetyScore: 85,
                    communityStatus: 'Safe'
                },
                charts: {
                    incidentTypes: {
                        labels: ['Flood', 'Fire', 'Medical Emergency', 'Traffic Accident', 'Storm'],
                        data: [12, 8, 15, 6, 9]
                    },
                    safetyTrends: {
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                        data: [82, 85, 78, 88, 85, 89]
                    },
                    communityEngagement: {
                        labels: ['Reports Submitted', 'Alerts Received', 'Safety Checks', 'Community Events'],
                        data: [25, 48, 32, 18]
                    }
                },
                alerts: [
                    {
                        id: 1,
                        type: 'warning',
                        message: 'Heavy rainfall expected in your area. Stay indoors and avoid low-lying areas.',
                        timestamp: new Date().toISOString(),
                        location: 'Your Area'
                    },
                    {
                        id: 2,
                        type: 'info',
                        message: 'Emergency evacuation drill scheduled for tomorrow at 10 AM.',
                        timestamp: new Date(Date.now() - 3600000).toISOString(),
                        location: 'Community Center'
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
                case 'incidents':
                    endpoint = '../api/citizen/incidents.php';
                    break;
                case 'aid':
                    endpoint = '../api/citizen/aid.php';
                    break;
                case 'alerts':
                    endpoint = '../api/citizen/alerts.php';
                    break;
                case 'status':
                    endpoint = '../api/citizen/status.php';
                    break;
                case 'resources':
                    endpoint = '../api/citizen/resources.php';
                    break;
                case 'profile':
                    endpoint = '../api/citizen/profile.php';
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
        if (metrics.activeIncidents !== undefined) {
            document.getElementById('activeIncidents').textContent = metrics.activeIncidents;
        }
        if (metrics.pendingRequests !== undefined) {
            document.getElementById('pendingRequests').textContent = metrics.pendingRequests;
        }
        if (metrics.resolvedIssues !== undefined) {
            document.getElementById('resolvedIssues').textContent = metrics.resolvedIssues;
        }
        if (metrics.responseTime !== undefined) {
            document.getElementById('responseTime').textContent = metrics.responseTime;
        }
    }

    initializeCharts(chartData) {
        // Incident Reports Chart
        const incidentCtx = document.getElementById('incidentChart');
        if (incidentCtx && chartData.incidentReports) {
            if (this.charts.incident) {
                this.charts.incident.destroy();
            }
            
            this.charts.incident = new Chart(incidentCtx, {
                type: 'bar',
                data: {
                    labels: chartData.incidentReports.labels,
                    datasets: [{
                        label: 'Incidents',
                        data: chartData.incidentReports.data,
                        backgroundColor: '#dc2626'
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
    }

    displaySectionData(sectionName, data) {
        switch (sectionName) {
            case 'incidents':
                this.displayIncidents(data);
                break;
            case 'aid':
                this.displayAidRequests(data);
                break;
            case 'alerts':
                this.displayAlerts(data);
                break;
            case 'status':
                this.displayRequestStatus(data);
                break;
            case 'resources':
                this.displayResources(data);
                break;
            case 'profile':
                this.displayProfile(data);
                break;
        }
    }

    displayIncidents(incidents) {
        const container = document.getElementById('incidentForm');
        if (!incidents || incidents.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No incidents reported</p>';
            return;
        }

        const incidentsList = incidents.map(incident => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${incident.type}</h4>
                        <p class="text-sm text-gray-600">${incident.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Location: ${incident.location}</span>
                            <span class="text-xs text-gray-500">Severity: ${incident.severity}</span>
                            <span class="text-xs text-gray-500">Reported: ${new Date(incident.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${incident.status}">${incident.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-outline btn-sm" onclick="viewIncident(${incident.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-primary btn-sm" onclick="updateIncident(${incident.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = incidentsList;
    }

    displayAidRequests(aidRequests) {
        const container = document.getElementById('aidForm');
        if (!aidRequests || aidRequests.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No aid requests</p>';
            return;
        }

        const aidRequestsList = aidRequests.map(request => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${request.type}</h4>
                        <p class="text-sm text-gray-600">${request.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Location: ${request.location}</span>
                            <span class="text-xs text-gray-500">Priority: ${request.priority}</span>
                            <span class="text-xs text-gray-500">Requested: ${new Date(request.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${request.status}">${request.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-outline btn-sm" onclick="viewAidRequest(${request.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-primary btn-sm" onclick="updateAidRequest(${request.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = aidRequestsList;
    }

    displayAlerts(alerts) {
        const container = document.getElementById('alertsList');
        if (!alerts || alerts.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No active alerts</p>';
            return;
        }

        const alertsList = alerts.map(alert => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${alert.title}</h4>
                        <p class="text-sm text-gray-600">${alert.message}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Type: ${alert.type}</span>
                            <span class="text-xs text-gray-500">Area: ${alert.area}</span>
                            <span class="text-xs text-gray-500">Issued: ${new Date(alert.issued_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <span class="status-badge status-${alert.severity}">${alert.severity}</span>
                </div>
            </div>
        `).join('');

        container.innerHTML = alertsList;
    }

    displayRequestStatus(requests) {
        const container = document.getElementById('requestsList');
        if (!requests || requests.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No requests found</p>';
            return;
        }

        const requestsList = requests.map(request => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${request.title}</h4>
                        <p class="text-sm text-gray-600">${request.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Type: ${request.type}</span>
                            <span class="text-xs text-gray-500">Submitted: ${new Date(request.created_at).toLocaleString()}</span>
                            <span class="text-xs text-gray-500">Last Update: ${new Date(request.updated_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${request.status}">${request.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-outline btn-sm" onclick="viewRequest(${request.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = requestsList;
    }

    displayResources(resources) {
        const contactsContainer = document.getElementById('emergencyContacts');
        const guidelinesContainer = document.getElementById('safetyGuidelines');

        if (resources.contacts) {
            const contactsList = resources.contacts.map(contact => `
                <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                    <div>
                        <h4 class="font-semibold text-gray-900">${contact.name}</h4>
                        <p class="text-sm text-gray-600">${contact.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Phone: ${contact.phone}</span>
                            <span class="text-xs text-gray-500">Type: ${contact.type}</span>
                        </div>
                    </div>
                </div>
            `).join('');
            contactsContainer.innerHTML = contactsList;
        }

        if (resources.guidelines) {
            const guidelinesList = resources.guidelines.map(guideline => `
                <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                    <div>
                        <h4 class="font-semibold text-gray-900">${guideline.title}</h4>
                        <p class="text-sm text-gray-600">${guideline.content}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Category: ${guideline.category}</span>
                            <span class="text-xs text-gray-500">Updated: ${new Date(guideline.updated_at).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            `).join('');
            guidelinesContainer.innerHTML = guidelinesList;
        }
    }

    displayProfile(profile) {
        const container = document.getElementById('profileInfo');
        if (!profile) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">Profile information not available</p>';
            return;
        }

        const profileInfo = `
            <div class="space-y-4">
                <div>
                    <label class="text-sm font-medium text-gray-700">Name</label>
                    <p class="text-sm text-gray-900">${profile.name}</p>
                </div>
                <div>
                    <label class="text-sm font-medium text-gray-700">Email</label>
                    <p class="text-sm text-gray-900">${profile.email}</p>
                </div>
                <div>
                    <label class="text-sm font-medium text-gray-700">Phone</label>
                    <p class="text-sm text-gray-900">${profile.phone}</p>
                </div>
                <div>
                    <label class="text-sm font-medium text-gray-700">Address</label>
                    <p class="text-sm text-gray-900">${profile.address}</p>
                </div>
                <div>
                    <label class="text-sm font-medium text-gray-700">Emergency Contact</label>
                    <p class="text-sm text-gray-900">${profile.emergency_contact}</p>
                </div>
                <div>
                    <label class="text-sm font-medium text-gray-700">Medical Information</label>
                    <p class="text-sm text-gray-900">${profile.medical_info || 'None provided'}</p>
                </div>
            </div>
        `;
        container.innerHTML = profileInfo;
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
function reportIncident() {
    document.getElementById('incidentModal').classList.add('show');
}

function requestAid() {
    document.getElementById('aidModal').classList.add('show');
}

function triggerSOS() {
    if (confirm('Are you sure you want to trigger an emergency SOS? This will immediately alert emergency responders.')) {
        getCurrentLocation().then(location => {
            submitSOS(location);
        }).catch(error => {
            console.error('Location error:', error);
            submitSOS(null);
        });
    }
}

function checkStatus() {
    dashboard.showSection('status');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

async function submitIncident() {
    const type = document.getElementById('incidentType').value;
    const location = document.getElementById('incidentLocation').value;
    const description = document.getElementById('incidentDescription').value;
    const severity = document.getElementById('incidentSeverity').value;
    const contactPhone = document.getElementById('contactPhone').value;

    if (!type || !location || !description || !severity || !contactPhone) {
        dashboard.showNotification('Please fill in all fields', 'error');
        return;
    }

    try {
        const response = await fetch('../api/citizen/incidents.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                type,
                location,
                description,
                severity,
                contact_phone: contactPhone
            })
        });

        const data = await response.json();

        if (data.success) {
            dashboard.showNotification('Incident reported successfully', 'success');
            closeModal('incidentModal');
            document.getElementById('incidentForm').reset();
            dashboard.loadSectionData('incidents');
        } else {
            dashboard.showNotification(data.message || 'Failed to report incident', 'error');
        }
    } catch (error) {
        console.error('Submit incident error:', error);
        dashboard.showNotification('Failed to report incident', 'error');
    }
}

async function submitAidRequest() {
    const type = document.getElementById('aidType').value;
    const location = document.getElementById('aidLocation').value;
    const description = document.getElementById('aidDescription').value;
    const priority = document.getElementById('aidPriority').value;
    const contact = document.getElementById('aidContact').value;

    if (!type || !location || !description || !priority || !contact) {
        dashboard.showNotification('Please fill in all fields', 'error');
        return;
    }

    try {
        const response = await fetch('../api/citizen/aid.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                type,
                location,
                description,
                priority,
                contact
            })
        });

        const data = await response.json();

        if (data.success) {
            dashboard.showNotification('Aid request submitted successfully', 'success');
            closeModal('aidModal');
            document.getElementById('aidRequestForm').reset();
            dashboard.loadSectionData('aid');
        } else {
            dashboard.showNotification(data.message || 'Failed to submit aid request', 'error');
        }
    } catch (error) {
        console.error('Submit aid request error:', error);
        dashboard.showNotification('Failed to submit aid request', 'error');
    }
}

async function submitSOS(location) {
    try {
        const response = await fetch('../api/emergency/sos.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                location: location || 'Location not available',
                timestamp: new Date().toISOString()
            })
        });

        const data = await response.json();

        if (data.success) {
            dashboard.showNotification('SOS alert sent successfully. Help is on the way!', 'success');
        } else {
            dashboard.showNotification(data.message || 'Failed to send SOS alert', 'error');
        }
    } catch (error) {
        console.error('SOS error:', error);
        dashboard.showNotification('Failed to send SOS alert', 'error');
    }
}

function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            position => {
                const location = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };
                resolve(location);
            },
            error => {
                reject(error);
            }
        );
    });
}

function showIncidentForm() {
    document.getElementById('incidentModal').classList.add('show');
}

function showAidForm() {
    document.getElementById('aidModal').classList.add('show');
}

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

        // Close sidebar when clicking on nav items on mobile
        document.querySelectorAll('.sidebar-nav-item').forEach(item => {
            item.addEventListener('click', () => {
                if (window.innerWidth < 1024) {
                    this.closeMobileSidebar();
                }
            });
        });

        // Handle window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth >= 1024) {
                this.closeMobileSidebar();
            }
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
const dashboard = new CitizenDashboard();
