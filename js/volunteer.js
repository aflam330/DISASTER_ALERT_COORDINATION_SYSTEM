class VolunteerDashboard {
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
            name: 'Volunteer User',
            role: 'volunteer',
            email: 'vol@drh.com',
            skills: ['First Aid', 'Search & Rescue']
        };
        
        // Update UI with user info
        document.getElementById('userName').textContent = 'Volunteer Dashboard';
        document.getElementById('userAvatar').textContent = 'V';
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
            
            // Demo data for volunteer dashboard
            const demoData = {
                success: true,
                metrics: {
                    hoursVolunteered: 147,
                    tasksCompleted: 23,
                    impactPoints: 1850,
                    badgesEarned: 8
                },
                charts: {
                    activityTrends: {
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                        data: [18, 22, 28, 25, 32, 35]
                    },
                    taskTypes: {
                        labels: ['Community Support', 'Emergency Response', 'Food Distribution', 'Medical Aid', 'Education'],
                        data: [8, 5, 6, 3, 4]
                    },
                    skillDevelopment: {
                        labels: ['First Aid', 'Communication', 'Leadership', 'Technical Skills', 'Coordination'],
                        data: [85, 78, 92, 68, 88]
                    }
                },
                alerts: [
                    {
                        id: 1,
                        type: 'info',
                        message: 'New volunteer opportunity: Community food drive this Saturday',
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
                case 'tasks':
                    endpoint = '../api/volunteer/tasks.php';
                    break;
                case 'announcements':
                    endpoint = '../api/volunteer/announcements.php';
                    break;
                case 'profile':
                    endpoint = '../api/volunteer/profile.php';
                    break;
                case 'updates':
                    endpoint = '../api/volunteer/updates.php';
                    break;
                case 'schedule':
                    endpoint = '../api/volunteer/schedule.php';
                    break;
                case 'reports':
                    endpoint = '../api/volunteer/reports.php';
                    break;
                case 'communications':
                    endpoint = '../api/volunteer/communications.php';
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
        if (metrics.activeTasks !== undefined) {
            document.getElementById('activeTasks').textContent = metrics.activeTasks;
        }
        if (metrics.hoursWorked !== undefined) {
            document.getElementById('hoursWorked').textContent = metrics.hoursWorked;
        }
        if (metrics.completedTasks !== undefined) {
            document.getElementById('completedTasks').textContent = metrics.completedTasks;
        }
        if (metrics.rating !== undefined) {
            document.getElementById('rating').textContent = metrics.rating;
        }
    }

    initializeCharts(chartData) {
        // Task Completion Chart
        const taskCtx = document.getElementById('taskChart');
        if (taskCtx && chartData.taskCompletion) {
            if (this.charts.task) {
                this.charts.task.destroy();
            }
            
            this.charts.task = new Chart(taskCtx, {
                type: 'doughnut',
                data: {
                    labels: chartData.taskCompletion.labels,
                    datasets: [{
                        data: chartData.taskCompletion.data,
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

        // Hours Logged Chart
        const hoursCtx = document.getElementById('hoursChart');
        if (hoursCtx && chartData.hoursLogged) {
            if (this.charts.hours) {
                this.charts.hours.destroy();
            }
            
            this.charts.hours = new Chart(hoursCtx, {
                type: 'line',
                data: {
                    labels: chartData.hoursLogged.labels,
                    datasets: [{
                        label: 'Hours',
                        data: chartData.hoursLogged.data,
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

        // Activity Summary Chart (for reports section)
        const activityCtx = document.getElementById('activityChart');
        if (activityCtx && chartData.activitySummary) {
            if (this.charts.activity) {
                this.charts.activity.destroy();
            }
            
            this.charts.activity = new Chart(activityCtx, {
                type: 'bar',
                data: {
                    labels: chartData.activitySummary.labels,
                    datasets: [{
                        label: 'Activities',
                        data: chartData.activitySummary.data,
                        backgroundColor: '#7c3aed'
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
        if (performanceCtx && chartData.performanceMetrics) {
            if (this.charts.performance) {
                this.charts.performance.destroy();
            }
            
            this.charts.performance = new Chart(performanceCtx, {
                type: 'radar',
                data: {
                    labels: chartData.performanceMetrics.labels,
                    datasets: [{
                        label: 'Performance Score',
                        data: chartData.performanceMetrics.data,
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.2)',
                        pointBackgroundColor: '#f59e0b'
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
            case 'tasks':
                this.displayTasks(data);
                break;
            case 'announcements':
                this.displayAnnouncements(data);
                break;
            case 'profile':
                this.displayProfile(data);
                break;
            case 'updates':
                this.displayLiveUpdates(data);
                break;
            case 'schedule':
                this.displaySchedule(data);
                break;
            case 'communications':
                this.displayCommunications(data);
                break;
        }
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

    displayAnnouncements(announcements) {
        const container = document.getElementById('announcementsList');
        if (!announcements || announcements.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No announcements</p>';
            return;
        }

        const announcementsList = announcements.map(announcement => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${announcement.title}</h4>
                        <p class="text-sm text-gray-600">${announcement.content}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">From: ${announcement.sender}</span>
                            <span class="text-xs text-gray-500">Date: ${new Date(announcement.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <span class="status-badge status-${announcement.priority}">${announcement.priority}</span>
                </div>
            </div>
        `).join('');

        container.innerHTML = announcementsList;
    }

    displayProfile(profile) {
        const personalContainer = document.getElementById('personalInfo');
        const skillsContainer = document.getElementById('skillsAvailability');

        if (profile.personal) {
            const personalInfo = `
                <div class="space-y-4">
                    <div>
                        <label class="text-sm font-medium text-gray-700">Name</label>
                        <p class="text-sm text-gray-900">${profile.personal.name}</p>
                    </div>
                    <div>
                        <label class="text-sm font-medium text-gray-700">Email</label>
                        <p class="text-sm text-gray-900">${profile.personal.email}</p>
                    </div>
                    <div>
                        <label class="text-sm font-medium text-gray-700">Phone</label>
                        <p class="text-sm text-gray-900">${profile.personal.phone}</p>
                    </div>
                    <div>
                        <label class="text-sm font-medium text-gray-700">Location</label>
                        <p class="text-sm text-gray-900">${profile.personal.location}</p>
                    </div>
                    <div>
                        <label class="text-sm font-medium text-gray-700">Experience</label>
                        <p class="text-sm text-gray-900">${profile.personal.experience} years</p>
                    </div>
                </div>
            `;
            personalContainer.innerHTML = personalInfo;
        }

        if (profile.skills) {
            const skillsInfo = `
                <div class="space-y-4">
                    <div>
                        <label class="text-sm font-medium text-gray-700">Skills</label>
                        <div class="flex flex-wrap gap-2 mt-1">
                            ${profile.skills.map(skill => `
                                <span class="px-2 py-1 bg-primary text-white text-xs rounded">${skill}</span>
                            `).join('')}
                        </div>
                    </div>
                    <div>
                        <label class="text-sm font-medium text-gray-700">Availability</label>
                        <p class="text-sm text-gray-900">${profile.availability}</p>
                    </div>
                    <div>
                        <label class="text-sm font-medium text-gray-700">Preferred Tasks</label>
                        <p class="text-sm text-gray-900">${profile.preferred_tasks}</p>
                    </div>
                </div>
            `;
            skillsContainer.innerHTML = skillsInfo;
        }
    }

    displayLiveUpdates(updates) {
        const container = document.getElementById('liveUpdates');
        if (!updates || updates.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No live updates</p>';
            return;
        }

        const updatesList = updates.map(update => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${update.title}</h4>
                        <p class="text-sm text-gray-600">${update.content}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">From: ${update.sender}</span>
                            <span class="text-xs text-gray-500">Time: ${new Date(update.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <span class="status-badge status-${update.type}">${update.type}</span>
                </div>
            </div>
        `).join('');

        container.innerHTML = updatesList;
    }

    displaySchedule(schedule) {
        const container = document.getElementById('scheduleList');
        if (!schedule || schedule.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No upcoming shifts</p>';
            return;
        }

        const scheduleList = schedule.map(shift => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-center">
                    <div>
                        <h4 class="font-semibold text-gray-900">${shift.title}</h4>
                        <p class="text-sm text-gray-600">${shift.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Date: ${new Date(shift.date).toLocaleDateString()}</span>
                            <span class="text-xs text-gray-500">Time: ${shift.start_time} - ${shift.end_time}</span>
                            <span class="text-xs text-gray-500">Location: ${shift.location}</span>
                        </div>
                    </div>
                    <span class="status-badge status-${shift.status}">${shift.status}</span>
                </div>
            </div>
        `).join('');

        container.innerHTML = scheduleList;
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
function viewTasks() {
    dashboard.showSection('tasks');
}

function updateStatus() {
    document.getElementById('updateStatusModal').classList.add('show');
}

function reportIssue() {
    document.getElementById('reportIssueModal').classList.add('show');
}

function requestSupport() {
    // Implementation for requesting support
    dashboard.showNotification('Support request feature coming soon', 'info');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

async function saveStatusUpdate() {
    const taskId = document.getElementById('taskId').value;
    const status = document.getElementById('status').value;
    const progress = document.getElementById('progress').value;
    const notes = document.getElementById('notes').value;

    if (!taskId || !status || !progress) {
        dashboard.showNotification('Please fill in all required fields', 'error');
        return;
    }

    try {
        const response = await fetch('../api/volunteer/tasks.php', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                task_id: taskId,
                status,
                progress,
                notes
            })
        });

        const data = await response.json();

        if (data.success) {
            dashboard.showNotification('Status updated successfully', 'success');
            closeModal('updateStatusModal');
            document.getElementById('statusForm').reset();
            dashboard.loadSectionData('tasks');
        } else {
            dashboard.showNotification(data.message || 'Failed to update status', 'error');
        }
    } catch (error) {
        console.error('Update status error:', error);
        dashboard.showNotification('Failed to update status', 'error');
    }
}

async function submitIssueReport() {
    const type = document.getElementById('issueType').value;
    const title = document.getElementById('issueTitle').value;
    const description = document.getElementById('issueDescription').value;
    const priority = document.getElementById('issuePriority').value;

    if (!type || !title || !description || !priority) {
        dashboard.showNotification('Please fill in all fields', 'error');
        return;
    }

    try {
        const response = await fetch('../api/volunteer/issues.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                type,
                title,
                description,
                priority
            })
        });

        const data = await response.json();

        if (data.success) {
            dashboard.showNotification('Issue report submitted successfully', 'success');
            closeModal('reportIssueModal');
            document.getElementById('issueForm').reset();
        } else {
            dashboard.showNotification(data.message || 'Failed to submit issue report', 'error');
        }
    } catch (error) {
        console.error('Submit issue error:', error);
        dashboard.showNotification('Failed to submit issue report', 'error');
    }
}

function refreshTasks() {
    dashboard.loadSectionData('tasks');
}

function sendUpdate() {
    // Implementation for sending update
    dashboard.showNotification('Send update feature coming soon', 'info');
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
const dashboard = new VolunteerDashboard();
