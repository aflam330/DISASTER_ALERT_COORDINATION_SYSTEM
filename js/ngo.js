class NGODashboard {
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
            name: 'NGO User',
            role: 'ngo',
            email: 'ngo@drh.com',
            organization: 'Red Cross'
        };
        
        // Update UI with user info
        document.getElementById('userName').textContent = 'NGO Dashboard';
        document.getElementById('userAvatar').textContent = 'N';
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
            
            // Demo data for NGO dashboard
            const demoData = {
                success: true,
                metrics: {
                    activeProjects: 15,
                    volunteersManaged: 89,
                    beneficiariesServed: 2450,
                    resourcesDistributed: 156
                },
                charts: {
                    projectProgress: {
                        labels: ['Relief Operations', 'Medical Aid', 'Food Distribution', 'Shelter Support', 'Education'],
                        data: [85, 92, 78, 88, 73]
                    },
                    volunteerActivity: {
                        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                        data: [45, 52, 38, 65, 48, 72, 58]
                    },
                    impactMetrics: {
                        labels: ['Emergency Response', 'Community Support', 'Healthcare', 'Education', 'Rehabilitation'],
                        data: [320, 450, 280, 190, 165]
                    }
                },
                alerts: [
                    {
                        id: 1,
                        type: 'info',
                        message: 'New volunteer training session scheduled for this weekend',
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
                case 'relief':
                    endpoint = '../api/ngo/relief.php';
                    break;
                case 'volunteers':
                    endpoint = '../api/ngo/volunteers.php';
                    break;
                case 'resources':
                    endpoint = '../api/ngo/resources.php';
                    break;
                case 'coordination':
                    endpoint = '../api/ngo/coordination.php';
                    break;
                case 'rehabilitation':
                    endpoint = '../api/ngo/rehabilitation.php';
                    break;
                case 'reports':
                    endpoint = '../api/ngo/reports.php';
                    break;
                case 'communications':
                    endpoint = '../api/ngo/communications.php';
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
        if (metrics.activeRelief !== undefined) {
            document.getElementById('activeRelief').textContent = metrics.activeRelief;
        }
        if (metrics.activeVolunteers !== undefined) {
            document.getElementById('activeVolunteers').textContent = metrics.activeVolunteers;
        }
        if (metrics.resourcesDistributed !== undefined) {
            document.getElementById('resourcesDistributed').textContent = metrics.resourcesDistributed.toLocaleString();
        }
        if (metrics.communitiesServed !== undefined) {
            document.getElementById('communitiesServed').textContent = metrics.communitiesServed;
        }
    }

    initializeCharts(chartData) {
        // Relief Activities Chart
        const reliefCtx = document.getElementById('reliefChart');
        if (reliefCtx && chartData.reliefActivities) {
            if (this.charts.relief) {
                this.charts.relief.destroy();
            }
            
            this.charts.relief = new Chart(reliefCtx, {
                type: 'bar',
                data: {
                    labels: chartData.reliefActivities.labels,
                    datasets: [{
                        label: 'Activities',
                        data: chartData.reliefActivities.data,
                        backgroundColor: '#1e40af',
                        borderColor: '#1e3a8a',
                        borderWidth: 1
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

        // Volunteer Activity Chart
        const volunteerCtx = document.getElementById('volunteerChart');
        if (volunteerCtx && chartData.volunteerActivity) {
            if (this.charts.volunteer) {
                this.charts.volunteer.destroy();
            }
            
            this.charts.volunteer = new Chart(volunteerCtx, {
                type: 'line',
                data: {
                    labels: chartData.volunteerActivity.labels,
                    datasets: [{
                        label: 'Active Volunteers',
                        data: chartData.volunteerActivity.data,
                        borderColor: '#059669',
                        backgroundColor: 'rgba(5, 150, 105, 0.1)',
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

        // Activity Summary Chart (for reports section)
        const activityCtx = document.getElementById('activityChart');
        if (activityCtx && chartData.activitySummary) {
            if (this.charts.activity) {
                this.charts.activity.destroy();
            }
            
            this.charts.activity = new Chart(activityCtx, {
                type: 'doughnut',
                data: {
                    labels: chartData.activitySummary.labels,
                    datasets: [{
                        data: chartData.activitySummary.data,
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

        // Impact Metrics Chart
        const impactCtx = document.getElementById('impactChart');
        if (impactCtx && chartData.impactMetrics) {
            if (this.charts.impact) {
                this.charts.impact.destroy();
            }
            
            this.charts.impact = new Chart(impactCtx, {
                type: 'radar',
                data: {
                    labels: chartData.impactMetrics.labels,
                    datasets: [{
                        label: 'Impact Score',
                        data: chartData.impactMetrics.data,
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
            case 'relief':
                this.displayReliefOperations(data);
                break;
            case 'volunteers':
                this.displayVolunteers(data);
                break;
            case 'resources':
                this.displayResources(data);
                break;
            case 'coordination':
                this.displayCoordination(data);
                break;
            case 'rehabilitation':
                this.displayRehabilitation(data);
                break;
            case 'communications':
                this.displayCommunications(data);
                break;
        }
    }

    displayReliefOperations(operations) {
        const container = document.getElementById('reliefOperations');
        if (!operations || operations.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No active relief operations</p>';
            return;
        }

        const operationsList = operations.map(op => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${op.title}</h4>
                        <p class="text-sm text-gray-600">${op.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Location: ${op.location}</span>
                            <span class="text-xs text-gray-500">Type: ${op.type}</span>
                            <span class="text-xs text-gray-500">Volunteers: ${op.volunteer_count}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${op.status}">${op.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-outline btn-sm" onclick="viewReliefOperation(${op.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-primary btn-sm" onclick="editReliefOperation(${op.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-custom btn-success btn-sm" onclick="completeReliefOperation(${op.id})">
                                <i class="fas fa-check"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = operationsList;
    }

    displayVolunteers(volunteers) {
        const availableContainer = document.getElementById('availableVolunteers');
        const assignmentsContainer = document.getElementById('taskAssignments');

        if (volunteers.available) {
            const availableList = volunteers.available.map(volunteer => `
                <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                    <div class="flex justify-between items-center">
                        <div>
                            <h4 class="font-semibold text-gray-900">${volunteer.name}</h4>
                            <p class="text-sm text-gray-600">${volunteer.skills.join(', ')}</p>
                            <p class="text-xs text-gray-500">Experience: ${volunteer.experience} years</p>
                        </div>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-primary btn-sm" onclick="assignTask(${volunteer.id})">
                                Assign Task
                            </button>
                            <button class="btn-custom btn-outline btn-sm" onclick="viewVolunteerProfile(${volunteer.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
            availableContainer.innerHTML = availableList;
        }

        if (volunteers.assignments) {
            const assignmentsList = volunteers.assignments.map(assignment => `
                <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                    <div class="flex justify-between items-center">
                        <div>
                            <h4 class="font-semibold text-gray-900">${assignment.volunteer_name}</h4>
                            <p class="text-sm text-gray-600">Task: ${assignment.task_title}</p>
                            <p class="text-xs text-gray-500">Assigned: ${new Date(assignment.assigned_at).toLocaleDateString()}</p>
                        </div>
                        <span class="status-badge status-${assignment.status}">${assignment.status}</span>
                    </div>
                </div>
            `).join('');
            assignmentsContainer.innerHTML = assignmentsList;
        }
    }

    displayResources(resources) {
        const container = document.getElementById('resourceInventory');
        if (!resources || resources.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No resources found</p>';
            return;
        }

        const table = `
            <table class="custom-table">
                <thead>
                    <tr>
                        <th>Resource</th>
                        <th>Category</th>
                        <th>Available</th>
                        <th>Distributed</th>
                        <th>Location</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${resources.map(resource => `
                        <tr>
                            <td>${resource.name}</td>
                            <td>${resource.category}</td>
                            <td>${resource.available}</td>
                            <td>${resource.distributed}</td>
                            <td>${resource.location}</td>
                            <td>
                                <button class="btn-custom btn-outline btn-sm" onclick="viewResource(${resource.id})">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn-custom btn-primary btn-sm" onclick="distributeResource(${resource.id})">
                                    <i class="fas fa-arrow-right"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        container.innerHTML = table;
    }

    displayCoordination(coordination) {
        const partnersContainer = document.getElementById('partnerOrganizations');
        const meetingsContainer = document.getElementById('coordinationMeetings');

        if (coordination.partners) {
            const partnersList = coordination.partners.map(partner => `
                <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                    <div class="flex justify-between items-center">
                        <div>
                            <h4 class="font-semibold text-gray-900">${partner.name}</h4>
                            <p class="text-sm text-gray-600">${partner.contact_person}</p>
                            <p class="text-xs text-gray-500">Phone: ${partner.phone}</p>
                        </div>
                        <span class="status-badge status-${partner.status}">${partner.status}</span>
                    </div>
                </div>
            `).join('');
            partnersContainer.innerHTML = partnersList;
        }

        if (coordination.meetings) {
            const meetingsList = coordination.meetings.map(meeting => `
                <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                    <div class="flex justify-between items-center">
                        <div>
                            <h4 class="font-semibold text-gray-900">${meeting.title}</h4>
                            <p class="text-sm text-gray-600">${meeting.description}</p>
                            <p class="text-xs text-gray-500">Date: ${new Date(meeting.scheduled_at).toLocaleString()}</p>
                        </div>
                        <span class="status-badge status-${meeting.status}">${meeting.status}</span>
                    </div>
                </div>
            `).join('');
            meetingsContainer.innerHTML = meetingsList;
        }
    }

    displayRehabilitation(programs) {
        const container = document.getElementById('rehabilitationPrograms');
        if (!programs || programs.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No rehabilitation programs found</p>';
            return;
        }

        const programsList = programs.map(program => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${program.title}</h4>
                        <p class="text-sm text-gray-600">${program.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Duration: ${program.duration}</span>
                            <span class="text-xs text-gray-500">Beneficiaries: ${program.beneficiary_count}</span>
                            <span class="text-xs text-gray-500">Budget: $${program.budget.toLocaleString()}</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${program.status}">${program.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-outline btn-sm" onclick="viewProgram(${program.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-primary btn-sm" onclick="editProgram(${program.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = programsList;
    }

    displayCommunications(messages) {
        const container = document.getElementById('messagesList');
        if (!messages || messages.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No messages found</p>';
            return;
        }

        const messagesList = messages.map(message => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${message.subject}</h4>
                        <p class="text-sm text-gray-600">${message.content}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">To: ${message.recipients}</span>
                            <span class="text-xs text-gray-500">Sent: ${new Date(message.sent_at).toLocaleString()}</span>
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
function startReliefOperation() {
    document.getElementById('reliefModal').classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

async function saveReliefOperation() {
    const title = document.getElementById('reliefTitle').value;
    const location = document.getElementById('reliefLocation').value;
    const type = document.getElementById('reliefType').value;
    const description = document.getElementById('reliefDescription').value;
    const priority = document.getElementById('reliefPriority').value;

    if (!title || !location || !type || !description || !priority) {
        dashboard.showNotification('Please fill in all fields', 'error');
        return;
    }

    try {
        const response = await fetch('../api/ngo/relief.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                title,
                location,
                type,
                description,
                priority
            })
        });

        const data = await response.json();

        if (data.success) {
            dashboard.showNotification('Relief operation started successfully', 'success');
            closeModal('reliefModal');
            document.getElementById('reliefForm').reset();
            dashboard.loadSectionData('relief');
        } else {
            dashboard.showNotification(data.message || 'Failed to start relief operation', 'error');
        }
    } catch (error) {
        console.error('Save relief operation error:', error);
        dashboard.showNotification('Failed to start relief operation', 'error');
    }
}

function manageVolunteers() {
    dashboard.showSection('volunteers');
}

function distributeResources() {
    dashboard.showSection('resources');
}

function coordinateWithPartners() {
    dashboard.showSection('coordination');
}

function createRehabilitationProgram() {
    // Implementation for creating rehabilitation program
    dashboard.showNotification('Rehabilitation program creation feature coming soon', 'info');
}

function sendMessage() {
    // Implementation for sending message
    dashboard.showNotification('Message sending feature coming soon', 'info');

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
const dashboard = new NGODashboard();
