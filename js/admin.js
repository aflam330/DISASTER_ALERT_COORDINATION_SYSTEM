// Admin Dashboard JavaScript
class AdminDashboard {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.checkAuth();
        this.setupEventListeners();
        this.loadDashboardData();
        this.initializeCharts();
        this.setupNavigation();
    }

    checkAuth() {
        // Demo mode - no authentication required
        this.currentUser = {
            name: 'Admin User',
            role: 'admin',
            email: 'admin@drh.com'
        };
        document.getElementById('userName').textContent = 'Admin Dashboard';
    }

    setupEventListeners() {
        // Navigation - exclude the home button
        document.querySelectorAll('nav a:not([href="../index.html"])').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = e.target.getAttribute('href').substring(1);
                this.showSection(target);
            });
        });

        // Auto-refresh data every 30 seconds
        setInterval(() => {
            this.loadDashboardData();
        }, 30000);

        // Form submission handlers
        this.setupFormHandlers();

        // Modal close handlers
        this.setupModalHandlers();
    }

    setupFormHandlers() {
        // New Incident Form
        const incidentForm = document.getElementById('newIncidentForm');
        if (incidentForm) {
            incidentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = {
                    title: document.getElementById('incidentTitle').value,
                    type: document.getElementById('incidentType').value,
                    severity: document.getElementById('incidentSeverity').value,
                    location: document.getElementById('incidentLocation').value,
                    description: document.getElementById('incidentDescription').value
                };
                this.submitIncidentForm(formData);
            });
        }

        // New User Form
        const userForm = document.getElementById('newUserForm');
        if (userForm) {
            userForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = {
                    name: document.getElementById('userName').value,
                    email: document.getElementById('userEmail').value,
                    role: document.getElementById('userRole').value,
                    phone: document.getElementById('userPhone').value
                };
                this.submitUserForm(formData);
            });
        }

        // New Task Form
        const taskForm = document.getElementById('newTaskForm');
        if (taskForm) {
            taskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = {
                    title: document.getElementById('taskTitle').value,
                    priority: document.getElementById('taskPriority').value,
                    assignee: document.getElementById('taskAssignee').value,
                    dueDate: document.getElementById('taskDueDate').value,
                    description: document.getElementById('taskDescription').value
                };
                this.submitTaskForm(formData);
            });
        }

        // New Resource Form
        const resourceForm = document.getElementById('newResourceForm');
        if (resourceForm) {
            resourceForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = {
                    name: document.getElementById('resourceName').value,
                    type: document.getElementById('resourceType').value,
                    quantity: document.getElementById('resourceQuantity').value,
                    location: document.getElementById('resourceLocation').value,
                    description: document.getElementById('resourceDescription').value
                };
                this.submitResourceForm(formData);
            });
        }

        // Send Alert Form
        const alertForm = document.getElementById('sendAlertForm');
        if (alertForm) {
            alertForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = {
                    type: document.getElementById('alertType').value,
                    audience: document.getElementById('alertAudience').value,
                    message: document.getElementById('alertMessage').value,
                    location: document.getElementById('alertLocation').value
                };
                this.submitAlertForm(formData);
            });
        }
    }

    setupModalHandlers() {
        // Close modals when clicking outside
        document.querySelectorAll('[id$="Modal"]').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });

        // ESC key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const openModal = document.querySelector('[id$="Modal"]:not(.hidden)');
                if (openModal) {
                    this.closeModal(openModal.id);
                }
            }
        });
    }

    setupNavigation() {
        // Highlight active nav item
        document.querySelectorAll('nav a').forEach(link => {
            link.addEventListener('click', () => {
                document.querySelectorAll('nav a').forEach(l => {
                    l.classList.remove('bg-red-100', 'text-gray-700');
                    l.classList.add('text-gray-600');
                });
                link.classList.remove('text-gray-600');
                link.classList.add('bg-red-100', 'text-gray-700');
            });
        });
    }

    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('#dashboard, #incidents, #users, #tasks, #resources, #reports').forEach(section => {
            section.classList.add('hidden');
        });

        // Show target section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.remove('hidden');
            this.loadSectionData(sectionId);
        }
    }

    async loadDashboardData() {
        // Demo data for admin dashboard
        const demoData = {
            metrics: {
                activeIncidents: 12,
                activeUsers: 1247,
                pendingTasks: 34,
                availableResources: 156
            },
            charts: {
                incidents: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    data: [5, 8, 12, 15, 10, 12]
                },
                users: {
                    labels: ['Admin', 'Government', 'NGO', 'Volunteer', 'Rescue', 'Supplier', 'Citizen', 'Donor'],
                    data: [5, 25, 45, 180, 35, 28, 850, 79]
                }
            }
        };
        
        this.updateMetrics(demoData.metrics);
        this.updateCharts(demoData.charts);
    }

    async loadSectionData(sectionId) {
        switch (sectionId) {
            case 'incidents':
                this.loadIncidentsDemo();
                break;
            case 'users':
                this.loadUsersDemo();
                break;
            case 'tasks':
                this.loadTasksDemo();
                break;
            case 'resources':
                this.loadResourcesDemo();
                break;
            case 'reports':
                this.loadReportsDemo();
                break;
        }
    }

    updateMetrics(metrics) {
        if (metrics) {
            document.getElementById('activeIncidents').textContent = metrics.activeIncidents || 0;
            document.getElementById('activeUsers').textContent = metrics.activeUsers || 0;
            document.getElementById('pendingTasks').textContent = metrics.pendingTasks || 0;
            document.getElementById('availableResources').textContent = metrics.availableResources || 0;
        }
    }

    initializeCharts() {
        // Incident Trends Chart
        const incidentCtx = document.getElementById('incidentChart').getContext('2d');
        this.incidentChart = new Chart(incidentCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Incidents',
                    data: [12, 19, 3, 5, 2, 3],
                    borderColor: 'rgb(220, 38, 38)',
                    backgroundColor: 'rgba(220, 38, 38, 0.1)',
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });

        // User Activity Chart
        const userCtx = document.getElementById('userActivityChart').getContext('2d');
        this.userActivityChart = new Chart(userCtx, {
            type: 'bar',
            data: {
                labels: ['Admin', 'Government', 'NGO', 'Volunteer', 'Rescue', 'Supplier', 'Citizen', 'Donor'],
                datasets: [{
                    label: 'Active Users',
                    data: [5, 25, 45, 120, 30, 15, 800, 50],
                    backgroundColor: [
                        'rgba(220, 38, 38, 0.8)',
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(245, 158, 11, 0.8)',
                        'rgba(249, 115, 22, 0.8)',
                        'rgba(20, 184, 166, 0.8)',
                        'rgba(236, 72, 153, 0.8)',
                        'rgba(99, 102, 241, 0.8)'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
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

    updateCharts(chartData) {
        if (chartData && chartData.incidents) {
            this.incidentChart.data.labels = chartData.incidents.labels;
            this.incidentChart.data.datasets[0].data = chartData.incidents.data;
            this.incidentChart.update();
        }

        if (chartData && chartData.users) {
            this.userActivityChart.data.datasets[0].data = chartData.users.data;
            this.userActivityChart.update();
        }
    }

    async loadIncidents() {
        try {
            const response = await fetch('../api/admin/incidents.php', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const incidents = await response.json();
                this.displayIncidents(incidents);
            }
        } catch (error) {
            console.error('Error loading incidents:', error);
            this.displayIncidents([]);
        }
    }

    displayIncidents(incidents) {
        const container = document.getElementById('incidentsTable');
        
        if (!incidents.length) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">No incidents found</p>';
            return;
        }

        const table = `
            <table class="w-full">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${incidents.map(incident => `
                        <tr>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${incident.id}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${incident.title}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${incident.type}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                    ${this.getSeverityColor(incident.severity)}">
                                    ${incident.severity}
                                </span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                    ${this.getStatusColor(incident.status)}">
                                    ${incident.status}
                                </span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button onclick="adminDashboard.viewIncident(${incident.id})" class="text-blue-600 hover:text-blue-900 mr-2">View</button>
                                <button onclick="adminDashboard.editIncident(${incident.id})" class="text-green-600 hover:text-green-900 mr-2">Edit</button>
                                <button onclick="adminDashboard.deleteIncident(${incident.id})" class="text-red-600 hover:text-red-900">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        container.innerHTML = table;
    }

    async loadUsers() {
        try {
            const response = await fetch('../api/admin/users.php', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const users = await response.json();
                this.displayUsers(users);
            }
        } catch (error) {
            console.error('Error loading users:', error);
            this.displayUsers([]);
        }
    }

    displayUsers(users) {
        const container = document.getElementById('usersTable');
        
        if (!users.length) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">No users found</p>';
            return;
        }

        const table = `
            <table class="w-full">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${users.map(user => `
                        <tr>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${user.id}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${user.name}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${user.email}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${user.role}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                    ${this.getStatusColor(user.status)}">
                                    ${user.status}
                                </span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button onclick="adminDashboard.viewUser(${user.id})" class="text-blue-600 hover:text-blue-900 mr-2">View</button>
                                <button onclick="adminDashboard.editUser(${user.id})" class="text-green-600 hover:text-green-900 mr-2">Edit</button>
                                <button onclick="adminDashboard.toggleUserStatus(${user.id})" class="text-yellow-600 hover:text-yellow-900">Toggle</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        container.innerHTML = table;
    }

    async loadTasks() {
        try {
            const response = await fetch('../api/admin/tasks.php', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const tasks = await response.json();
                this.displayTasks(tasks);
            }
        } catch (error) {
            console.error('Error loading tasks:', error);
            this.displayTasks([]);
        }
    }

    displayTasks(tasks) {
        const container = document.getElementById('tasksTable');
        
        if (!tasks.length) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">No tasks found</p>';
            return;
        }

        const table = `
            <table class="w-full">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${tasks.map(task => `
                        <tr>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${task.id}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${task.title}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${task.type}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                    ${this.getPriorityColor(task.priority)}">
                                    ${task.priority}
                                </span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                    ${this.getStatusColor(task.status)}">
                                    ${task.status}
                                </span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button onclick="adminDashboard.viewTask(${task.id})" class="text-blue-600 hover:text-blue-900 mr-2">View</button>
                                <button onclick="adminDashboard.editTask(${task.id})" class="text-green-600 hover:text-green-900 mr-2">Edit</button>
                                <button onclick="adminDashboard.deleteTask(${task.id})" class="text-red-600 hover:text-red-900">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        container.innerHTML = table;
    }

    async loadResources() {
        try {
            const response = await fetch('../api/admin/resources.php', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const resources = await response.json();
                this.displayResources(resources);
            }
        } catch (error) {
            console.error('Error loading resources:', error);
            this.displayResources([]);
        }
    }

    displayResources(resources) {
        const container = document.getElementById('resourcesTable');
        
        if (!resources.length) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">No resources found</p>';
            return;
        }

        const table = `
            <table class="w-full">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${resources.map(resource => `
                        <tr>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${resource.id}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${resource.name}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${resource.type}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${resource.quantity} ${resource.unit}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                    ${this.getStatusColor(resource.status)}">
                                    ${resource.status}
                                </span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button onclick="adminDashboard.viewResource(${resource.id})" class="text-blue-600 hover:text-blue-900 mr-2">View</button>
                                <button onclick="adminDashboard.editResource(${resource.id})" class="text-green-600 hover:text-green-900 mr-2">Edit</button>
                                <button onclick="adminDashboard.deleteResource(${resource.id})" class="text-red-600 hover:text-red-900">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        container.innerHTML = table;
    }

    async loadReports() {
        const container = document.getElementById('reportsContent');
        container.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="bg-gray-50 p-4 rounded-lg">
                    <h3 class="text-lg font-semibold mb-2">System Performance</h3>
                    <p class="text-3xl font-bold text-green-600">98.5%</p>
                    <p class="text-sm text-gray-600">Uptime</p>
                </div>
                <div class="bg-gray-50 p-4 rounded-lg">
                    <h3 class="text-lg font-semibold mb-2">Response Time</h3>
                    <p class="text-3xl font-bold text-blue-600">2.3s</p>
                    <p class="text-sm text-gray-600">Average</p>
                </div>
            </div>
        `;
    }

    // Utility functions for colors
    getSeverityColor(severity) {
        const colors = {
            'low': 'bg-green-100 text-green-800',
            'medium': 'bg-yellow-100 text-yellow-800',
            'high': 'bg-orange-100 text-orange-800',
            'critical': 'bg-red-100 text-red-800'
        };
        return colors[severity] || 'bg-gray-100 text-gray-800';
    }

    getStatusColor(status) {
        const colors = {
            'active': 'bg-green-100 text-green-800',
            'pending': 'bg-yellow-100 text-yellow-800',
            'in_progress': 'bg-blue-100 text-blue-800',
            'completed': 'bg-green-100 text-green-800',
            'cancelled': 'bg-red-100 text-red-800',
            'suspended': 'bg-gray-100 text-gray-800'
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

    // Action functions
    createIncident() {
        this.openModal('newIncidentModal');
    }

    sendAlert() {
        this.openModal('sendAlertModal');
    }

    generateReport() {
        this.showNotification('Generating report...', 'info');
        // Simulate report generation
        setTimeout(() => {
            this.showNotification('Report generated successfully! Download will start shortly.', 'success');
            // In a real app, this would trigger a file download
        }, 2000);
    }

    manageUsers() {
        this.showSection('users');
    }

    createUser() {
        this.openModal('newUserModal');
    }

    createTask() {
        this.openModal('newTaskModal');
    }

    addResource() {
        this.openModal('newResourceModal');
    }

    exportReport() {
        this.showNotification('Preparing export...', 'info');
        // Simulate export process
        setTimeout(() => {
            this.showNotification('Report exported successfully!', 'success');
            // In a real app, this would trigger a file download
        }, 1500);
    }

    // Modal management functions
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            // Focus on first input field
            const firstInput = modal.querySelector('input, select, textarea');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            // Reset form
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
            }
        }
    }

    // Form submission handlers
    async submitIncidentForm(formData) {
        try {
            this.showNotification('Creating incident...', 'info');
            
            // In a real application, this would make an API call
            // const response = await fetch('/api/admin/incidents', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(formData)
            // });
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            this.showNotification('Incident created successfully!', 'success');
            this.closeModal('newIncidentModal');
            
            // Refresh incidents if we're on the incidents page
            if (!document.getElementById('incidents').classList.contains('hidden')) {
                this.loadIncidentsDemo();
            }
            
            // Update dashboard metrics
            this.loadDashboardData();
            
        } catch (error) {
            console.error('Error creating incident:', error);
            this.showNotification('Failed to create incident. Please try again.', 'error');
        }
    }

    async submitUserForm(formData) {
        try {
            this.showNotification('Adding user...', 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            this.showNotification('User added successfully!', 'success');
            this.closeModal('newUserModal');
            
            // Refresh users if we're on the users page
            if (!document.getElementById('users').classList.contains('hidden')) {
                this.loadUsersDemo();
            }
            
            this.loadDashboardData();
            
        } catch (error) {
            console.error('Error adding user:', error);
            this.showNotification('Failed to add user. Please try again.', 'error');
        }
    }

    async submitTaskForm(formData) {
        try {
            this.showNotification('Creating task...', 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            this.showNotification('Task created successfully!', 'success');
            this.closeModal('newTaskModal');
            
            // Refresh tasks if we're on the tasks page
            if (!document.getElementById('tasks').classList.contains('hidden')) {
                this.loadTasksDemo();
            }
            
            this.loadDashboardData();
            
        } catch (error) {
            console.error('Error creating task:', error);
            this.showNotification('Failed to create task. Please try again.', 'error');
        }
    }

    async submitResourceForm(formData) {
        try {
            this.showNotification('Adding resource...', 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            this.showNotification('Resource added successfully!', 'success');
            this.closeModal('newResourceModal');
            
            // Refresh resources if we're on the resources page
            if (!document.getElementById('resources').classList.contains('hidden')) {
                this.loadResourcesDemo();
            }
            
            this.loadDashboardData();
            
        } catch (error) {
            console.error('Error adding resource:', error);
            this.showNotification('Failed to add resource. Please try again.', 'error');
        }
    }

    async submitAlertForm(formData) {
        try {
            this.showNotification('Sending alert...', 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            this.showNotification(`Alert sent successfully to ${formData.audience}!`, 'success');
            this.closeModal('sendAlertModal');
            
        } catch (error) {
            console.error('Error sending alert:', error);
            this.showNotification('Failed to send alert. Please try again.', 'error');
        }
    }

    // Notification system
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg z-50 transform transition-all duration-300 ${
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
                } mr-2"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto remove after 4 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 4000);
    }

    // CRUD operations
    async viewIncident(id) {
        try {
            this.showNotification(`Loading incident ${id} details...`, 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // In a real app, this would fetch incident details and show in a modal
            const incidentDetails = {
                id: id,
                title: 'Sample Incident',
                type: 'Flood',
                severity: 'High',
                location: 'Downtown Area',
                description: 'Emergency flood situation requiring immediate attention.',
                status: 'Active',
                reportedAt: new Date().toISOString()
            };
            
            this.showIncidentDetails(incidentDetails);
            
        } catch (error) {
            console.error('Error viewing incident:', error);
            this.showNotification('Failed to load incident details.', 'error');
        }
    }

    async editIncident(id) {
        try {
            this.showNotification(`Loading incident ${id} for editing...`, 'info');
            
            // Simulate API call to get incident data
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Pre-populate the form with existing data
            document.getElementById('incidentTitle').value = 'Sample Incident Title';
            document.getElementById('incidentType').value = 'flood';
            document.getElementById('incidentSeverity').value = 'high';
            document.getElementById('incidentLocation').value = 'Downtown Area';
            document.getElementById('incidentDescription').value = 'Sample description';
            
            this.openModal('newIncidentModal');
            
        } catch (error) {
            console.error('Error loading incident for edit:', error);
            this.showNotification('Failed to load incident for editing.', 'error');
        }
    }

    async deleteIncident(id) {
        if (confirm('Are you sure you want to delete this incident? This action cannot be undone.')) {
            try {
                this.showNotification(`Deleting incident ${id}...`, 'info');
                
                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                this.showNotification('Incident deleted successfully!', 'success');
                
                // Refresh the incidents list
                if (!document.getElementById('incidents').classList.contains('hidden')) {
                    this.loadIncidentsDemo();
                }
                
                // Update dashboard metrics
                this.loadDashboardData();
                
            } catch (error) {
                console.error('Error deleting incident:', error);
                this.showNotification('Failed to delete incident.', 'error');
            }
        }
    }

    async viewUser(id) {
        try {
            this.showNotification(`Loading user ${id} details...`, 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const userDetails = {
                id: id,
                name: 'John Doe',
                email: 'john.doe@example.com',
                role: 'Volunteer',
                status: 'Active',
                phone: '+1234567890',
                joinedAt: '2024-01-01',
                lastLogin: '2024-01-15'
            };
            
            this.showUserDetails(userDetails);
            
        } catch (error) {
            console.error('Error viewing user:', error);
            this.showNotification('Failed to load user details.', 'error');
        }
    }

    async editUser(id) {
        try {
            this.showNotification(`Loading user ${id} for editing...`, 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Pre-populate the form
            document.getElementById('userName').value = 'John Doe';
            document.getElementById('userEmail').value = 'john.doe@example.com';
            document.getElementById('userRole').value = 'volunteer';
            document.getElementById('userPhone').value = '+1234567890';
            
            this.openModal('newUserModal');
            
        } catch (error) {
            console.error('Error loading user for edit:', error);
            this.showNotification('Failed to load user for editing.', 'error');
        }
    }

    async toggleUserStatus(id) {
        try {
            this.showNotification(`Updating user ${id} status...`, 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 800));
            
            this.showNotification('User status updated successfully!', 'success');
            
            // Refresh the users list
            if (!document.getElementById('users').classList.contains('hidden')) {
                this.loadUsersDemo();
            }
            
        } catch (error) {
            console.error('Error toggling user status:', error);
            this.showNotification('Failed to update user status.', 'error');
        }
    }

    async viewTask(id) {
        try {
            this.showNotification(`Loading task ${id} details...`, 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const taskDetails = {
                id: id,
                title: 'Coordinate Rescue Teams',
                assignee: 'Rescue Team A',
                priority: 'High',
                status: 'In Progress',
                dueDate: '2024-01-16',
                description: 'Coordinate with all available rescue teams for emergency response.',
                createdAt: '2024-01-15'
            };
            
            this.showTaskDetails(taskDetails);
            
        } catch (error) {
            console.error('Error viewing task:', error);
            this.showNotification('Failed to load task details.', 'error');
        }
    }

    async editTask(id) {
        try {
            this.showNotification(`Loading task ${id} for editing...`, 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Pre-populate the form
            document.getElementById('taskTitle').value = 'Coordinate Rescue Teams';
            document.getElementById('taskPriority').value = 'high';
            document.getElementById('taskAssignee').value = 'rescue';
            document.getElementById('taskDueDate').value = '2024-01-16';
            document.getElementById('taskDescription').value = 'Coordinate with all available rescue teams.';
            
            this.openModal('newTaskModal');
            
        } catch (error) {
            console.error('Error loading task for edit:', error);
            this.showNotification('Failed to load task for editing.', 'error');
        }
    }

    async deleteTask(id) {
        if (confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
            try {
                this.showNotification(`Deleting task ${id}...`, 'info');
                
                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                this.showNotification('Task deleted successfully!', 'success');
                
                // Refresh the tasks list
                if (!document.getElementById('tasks').classList.contains('hidden')) {
                    this.loadTasksDemo();
                }
                
                this.loadDashboardData();
                
            } catch (error) {
                console.error('Error deleting task:', error);
                this.showNotification('Failed to delete task.', 'error');
            }
        }
    }

    async viewResource(id) {
        try {
            this.showNotification(`Loading resource ${id} details...`, 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const resourceDetails = {
                id: id,
                name: 'Emergency Food Kits',
                type: 'Food',
                quantity: 500,
                location: 'Warehouse A',
                status: 'Available',
                description: 'Emergency food supplies for disaster relief.',
                addedAt: '2024-01-10'
            };
            
            this.showResourceDetails(resourceDetails);
            
        } catch (error) {
            console.error('Error viewing resource:', error);
            this.showNotification('Failed to load resource details.', 'error');
        }
    }

    async editResource(id) {
        try {
            this.showNotification(`Loading resource ${id} for editing...`, 'info');
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Pre-populate the form
            document.getElementById('resourceName').value = 'Emergency Food Kits';
            document.getElementById('resourceType').value = 'food';
            document.getElementById('resourceQuantity').value = '500';
            document.getElementById('resourceLocation').value = 'Warehouse A';
            document.getElementById('resourceDescription').value = 'Emergency food supplies for disaster relief.';
            
            this.openModal('newResourceModal');
            
        } catch (error) {
            console.error('Error loading resource for edit:', error);
            this.showNotification('Failed to load resource for editing.', 'error');
        }
    }

    async deleteResource(id) {
        if (confirm('Are you sure you want to delete this resource? This action cannot be undone.')) {
            try {
                this.showNotification(`Deleting resource ${id}...`, 'info');
                
                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                this.showNotification('Resource deleted successfully!', 'success');
                
                // Refresh the resources list
                if (!document.getElementById('resources').classList.contains('hidden')) {
                    this.loadResourcesDemo();
                }
                
                this.loadDashboardData();
                
            } catch (error) {
                console.error('Error deleting resource:', error);
                this.showNotification('Failed to delete resource.', 'error');
            }
        }
    }

    // Detail view functions (these would show detailed information in modals)
    showIncidentDetails(incident) {
        this.showNotification(`Incident Details: ${incident.title} - ${incident.severity} severity in ${incident.location}`, 'info');
    }

    showUserDetails(user) {
        this.showNotification(`User Details: ${user.name} (${user.role}) - ${user.status}`, 'info');
    }

    showTaskDetails(task) {
        this.showNotification(`Task Details: ${task.title} - ${task.priority} priority, due ${task.dueDate}`, 'info');
    }

    showResourceDetails(resource) {
        this.showNotification(`Resource Details: ${resource.name} - ${resource.quantity} units at ${resource.location}`, 'info');
    }

    // Demo data methods
    loadIncidentsDemo() {
        const demoIncidents = [
            { id: 1, title: 'Flood in Downtown Area', type: 'Flood', severity: 'High', status: 'Active', location: 'Downtown', created: '2024-01-15' },
            { id: 2, title: 'Earthquake Response', type: 'Earthquake', severity: 'Critical', status: 'Active', location: 'North District', created: '2024-01-14' },
            { id: 3, title: 'Fire Emergency', type: 'Fire', severity: 'Medium', status: 'Resolved', location: 'Industrial Zone', created: '2024-01-13' },
            { id: 4, title: 'Storm Damage', type: 'Storm', severity: 'Low', status: 'Active', location: 'Coastal Area', created: '2024-01-12' }
        ];

        const table = document.getElementById('incidentsTable');
        table.innerHTML = `
            <table class="min-w-full">
                <thead>
                    <tr class="bg-gray-50">
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${demoIncidents.map(incident => `
                        <tr>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${incident.id}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${incident.title}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${incident.type}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    incident.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                                    incident.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                                    incident.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-green-100 text-green-800'
                                }">${incident.severity}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    incident.status === 'Active' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                                }">${incident.status}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${incident.location}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button onclick="viewIncident(${incident.id})" class="text-indigo-600 hover:text-indigo-900 mr-2">View</button>
                                <button onclick="editIncident(${incident.id})" class="text-yellow-600 hover:text-yellow-900 mr-2">Edit</button>
                                <button onclick="deleteIncident(${incident.id})" class="text-red-600 hover:text-red-900">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    loadUsersDemo() {
        const demoUsers = [
            { id: 1, name: 'John Admin', email: 'admin@drh.com', role: 'Admin', status: 'Active', lastLogin: '2024-01-15' },
            { id: 2, name: 'Sarah Gov', email: 'gov@drh.com', role: 'Government', status: 'Active', lastLogin: '2024-01-14' },
            { id: 3, name: 'Mike NGO', email: 'ngo@drh.com', role: 'NGO', status: 'Active', lastLogin: '2024-01-13' },
            { id: 4, name: 'Lisa Volunteer', email: 'vol@drh.com', role: 'Volunteer', status: 'Inactive', lastLogin: '2024-01-10' }
        ];

        const table = document.getElementById('usersTable');
        table.innerHTML = `
            <table class="min-w-full">
                <thead>
                    <tr class="bg-gray-50">
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${demoUsers.map(user => `
                        <tr>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${user.id}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${user.name}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${user.email}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${user.role}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }">${user.status}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${user.lastLogin}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button onclick="viewUser(${user.id})" class="text-indigo-600 hover:text-indigo-900 mr-2">View</button>
                                <button onclick="editUser(${user.id})" class="text-yellow-600 hover:text-yellow-900 mr-2">Edit</button>
                                <button onclick="toggleUserStatus(${user.id})" class="text-blue-600 hover:text-blue-900">Toggle</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    loadTasksDemo() {
        const demoTasks = [
            { id: 1, title: 'Coordinate Rescue Teams', assignee: 'Rescue Team A', priority: 'High', status: 'In Progress', dueDate: '2024-01-16' },
            { id: 2, title: 'Distribute Relief Supplies', assignee: 'NGO Team', priority: 'Medium', status: 'Pending', dueDate: '2024-01-17' },
            { id: 3, title: 'Update Emergency Contacts', assignee: 'Admin Team', priority: 'Low', status: 'Completed', dueDate: '2024-01-15' },
            { id: 4, title: 'Review Safety Protocols', assignee: 'Government Team', priority: 'High', status: 'In Progress', dueDate: '2024-01-18' }
        ];

        const table = document.getElementById('tasksTable');
        table.innerHTML = `
            <table class="min-w-full">
                <thead>
                    <tr class="bg-gray-50">
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignee</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${demoTasks.map(task => `
                        <tr>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${task.id}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${task.title}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${task.assignee}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    task.priority === 'High' ? 'bg-red-100 text-red-800' :
                                    task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-green-100 text-green-800'
                                }">${task.priority}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    task.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                    task.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                    'bg-yellow-100 text-yellow-800'
                                }">${task.status}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${task.dueDate}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button onclick="viewTask(${task.id})" class="text-indigo-600 hover:text-indigo-900 mr-2">View</button>
                                <button onclick="editTask(${task.id})" class="text-yellow-600 hover:text-yellow-900 mr-2">Edit</button>
                                <button onclick="deleteTask(${task.id})" class="text-red-600 hover:text-red-900">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    loadResourcesDemo() {
        const demoResources = [
            { id: 1, name: 'Emergency Food Kits', type: 'Food', quantity: 500, location: 'Warehouse A', status: 'Available' },
            { id: 2, name: 'Medical Supplies', type: 'Medical', quantity: 200, location: 'Hospital B', status: 'Available' },
            { id: 3, name: 'Water Bottles', type: 'Water', quantity: 1000, location: 'Distribution Center', status: 'Low Stock' },
            { id: 4, name: 'Blankets', type: 'Shelter', quantity: 300, location: 'Warehouse C', status: 'Available' }
        ];

        const table = document.getElementById('resourcesTable');
        table.innerHTML = `
            <table class="min-w-full">
                <thead>
                    <tr class="bg-gray-50">
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${demoResources.map(resource => `
                        <tr>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${resource.id}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${resource.name}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${resource.type}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${resource.quantity}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${resource.location}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    resource.status === 'Available' ? 'bg-green-100 text-green-800' :
                                    resource.status === 'Low Stock' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-red-100 text-red-800'
                                }">${resource.status}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button onclick="viewResource(${resource.id})" class="text-indigo-600 hover:text-indigo-900 mr-2">View</button>
                                <button onclick="editResource(${resource.id})" class="text-yellow-600 hover:text-yellow-900 mr-2">Edit</button>
                                <button onclick="deleteResource(${resource.id})" class="text-red-600 hover:text-red-900">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    loadReportsDemo() {
        // Initialize analytics charts
        this.initializeAnalyticsCharts();
        
        // Load recent reports
        this.loadRecentReports();
        
        // Update analytics metrics
        this.updateAnalyticsMetrics();
    }

    initializeAnalyticsCharts() {
        // Response Analytics Chart
        const responseCtx = document.getElementById('responseAnalyticsChart');
        if (responseCtx) {
            if (this.charts && this.charts.responseAnalytics) {
                this.charts.responseAnalytics.destroy();
            }
            
            if (!this.charts) this.charts = {};
            
            this.charts.responseAnalytics = new Chart(responseCtx, {
                type: 'line',
                data: {
                    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                    datasets: [{
                        label: 'Response Time (minutes)',
                        data: [15, 12, 18, 10, 14, 16, 11],
                        borderColor: '#3B82F6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        tension: 0.4,
                        fill: true
                    }, {
                        label: 'Incidents Resolved',
                        data: [8, 12, 6, 15, 10, 7, 14],
                        borderColor: '#10B981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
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

        // Efficiency Metrics Chart
        const efficiencyCtx = document.getElementById('efficiencyMetricsChart');
        if (efficiencyCtx) {
            if (this.charts && this.charts.efficiencyMetrics) {
                this.charts.efficiencyMetrics.destroy();
            }
            
            this.charts.efficiencyMetrics = new Chart(efficiencyCtx, {
                type: 'radar',
                data: {
                    labels: ['Response Time', 'Resource Utilization', 'Team Coordination', 'Communication', 'Recovery Rate'],
                    datasets: [{
                        label: 'Current Performance',
                        data: [85, 92, 78, 88, 82],
                        borderColor: '#8B5CF6',
                        backgroundColor: 'rgba(139, 92, 246, 0.2)',
                        pointBackgroundColor: '#8B5CF6',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: '#8B5CF6'
                    }, {
                        label: 'Target Performance',
                        data: [90, 95, 85, 90, 88],
                        borderColor: '#F59E0B',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        pointBackgroundColor: '#F59E0B',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: '#F59E0B'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    },
                    scales: {
                        r: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                stepSize: 20
                            }
                        }
                    }
                }
            });
        }
    }

    loadRecentReports() {
        const demoReports = [
            { 
                id: 1, 
                title: 'Monthly Incident Report', 
                type: 'Incident', 
                generated: '2024-01-15T10:30:00Z', 
                status: 'Ready',
                description: 'Comprehensive analysis of all incidents in January 2024',
                size: '2.4 MB'
            },
            { 
                id: 2, 
                title: 'Resource Utilization Report', 
                type: 'Resource', 
                generated: '2024-01-14T14:15:00Z', 
                status: 'Ready',
                description: 'Analysis of resource allocation and usage efficiency',
                size: '1.8 MB'
            },
            { 
                id: 3, 
                title: 'User Activity Report', 
                type: 'User', 
                generated: '2024-01-13T09:20:00Z', 
                status: 'Processing',
                description: 'User engagement and activity patterns analysis',
                size: 'Generating...'
            },
            { 
                id: 4, 
                title: 'Financial Transparency Report', 
                type: 'Financial', 
                generated: '2024-01-12T16:45:00Z', 
                status: 'Ready',
                description: 'Budget utilization and financial transparency report',
                size: '3.1 MB'
            },
            { 
                id: 5, 
                title: 'Performance Metrics Dashboard', 
                type: 'Performance', 
                generated: '2024-01-11T11:30:00Z', 
                status: 'Ready',
                description: 'System performance and operational efficiency metrics',
                size: '1.2 MB'
            }
        ];

        const container = document.getElementById('recentReportsList');
        container.innerHTML = `
            <div class="space-y-4">
                ${demoReports.map(report => `
                    <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all">
                        <div class="flex justify-between items-start">
                            <div class="flex-1">
                                <div class="flex items-center mb-2">
                                    <i class="fas ${this.getReportIcon(report.type)} text-gray-600 mr-2"></i>
                                    <h4 class="font-semibold text-gray-900">${report.title}</h4>
                                    <span class="ml-2 px-2 py-1 text-xs rounded-full ${
                                        report.status === 'Ready' ? 'bg-green-100 text-green-800' : 
                                        report.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-gray-100 text-gray-800'
                                    }">${report.status}</span>
                                </div>
                                <p class="text-sm text-gray-600 mb-2">${report.description}</p>
                                <div class="flex items-center text-xs text-gray-500 space-x-4">
                                    <span><i class="fas fa-calendar mr-1"></i>${new Date(report.generated).toLocaleDateString()}</span>
                                    <span><i class="fas fa-file-alt mr-1"></i>${report.size}</span>
                                    <span><i class="fas fa-tag mr-1"></i>${report.type}</span>
                                </div>
                            </div>
                            <div class="flex items-center space-x-2 ml-4">
                                <button onclick="viewReport(${report.id})" class="text-blue-600 hover:text-blue-800 text-sm px-2 py-1 rounded hover:bg-blue-50 transition-colors">
                                    <i class="fas fa-eye mr-1"></i>View
                                </button>
                                ${report.status === 'Ready' ? `
                                    <button onclick="downloadReport(${report.id})" class="text-green-600 hover:text-green-800 text-sm px-2 py-1 rounded hover:bg-green-50 transition-colors">
                                        <i class="fas fa-download mr-1"></i>Download
                                    </button>
                                ` : ''}
                                <button onclick="shareReport(${report.id})" class="text-purple-600 hover:text-purple-800 text-sm px-2 py-1 rounded hover:bg-purple-50 transition-colors">
                                    <i class="fas fa-share mr-1"></i>Share
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    getReportIcon(type) {
        const icons = {
            'Incident': 'fa-exclamation-triangle',
            'Resource': 'fa-boxes',
            'User': 'fa-users',
            'Financial': 'fa-dollar-sign',
            'Performance': 'fa-tachometer-alt'
        };
        return icons[type] || 'fa-file-alt';
    }

    updateAnalyticsMetrics() {
        // Update the metrics cards with animated counting
        this.animateCounter('totalReports', 24);
        this.animateCounter('peopleHelped', 8542);
        
        // Update text metrics
        setTimeout(() => {
            const avgResponseTime = document.getElementById('avgResponseTime');
            const successRate = document.getElementById('successRate');
            
            if (avgResponseTime) avgResponseTime.textContent = '12m';
            if (successRate) successRate.textContent = '94%';
        }, 500);
    }

    animateCounter(elementId, targetValue) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        let currentValue = 0;
        const increment = targetValue / 50;
        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= targetValue) {
                currentValue = targetValue;
                clearInterval(timer);
            }
            element.textContent = Math.floor(currentValue).toLocaleString();
        }, 30);
    }
}

// Initialize admin dashboard
const adminDashboard = new AdminDashboard();

// Global functions for onclick handlers
function logout() {
    window.location.href = '../index.html';
}

function createIncident() {
    adminDashboard.createIncident();
}

function sendAlert() {
    adminDashboard.sendAlert();
}

function generateReport() {
    adminDashboard.generateReport();
}

function manageUsers() {
    adminDashboard.manageUsers();
}

function createUser() {
    adminDashboard.createUser();
}

function createTask() {
    adminDashboard.createTask();
}

function addResource() {
    adminDashboard.addResource();
}

function exportReport() {
    adminDashboard.exportReport();
}

// Modal management global functions
function closeModal(modalId) {
    adminDashboard.closeModal(modalId);
}

// CRUD operation global functions
function viewIncident(id) {
    adminDashboard.viewIncident(id);
}

function editIncident(id) {
    adminDashboard.editIncident(id);
}

function deleteIncident(id) {
    adminDashboard.deleteIncident(id);
}

function viewUser(id) {
    adminDashboard.viewUser(id);
}

function editUser(id) {
    adminDashboard.editUser(id);
}

function toggleUserStatus(id) {
    adminDashboard.toggleUserStatus(id);
}

function viewTask(id) {
    adminDashboard.viewTask(id);
}

function editTask(id) {
    adminDashboard.editTask(id);
}

function deleteTask(id) {
    adminDashboard.deleteTask(id);
}

function viewResource(id) {
    adminDashboard.viewResource(id);
}

function editResource(id) {
    adminDashboard.editResource(id);
}

function deleteResource(id) {
    adminDashboard.deleteResource(id);
}

// Reports & Analytics Functions
function generateCustomReport() {
    adminDashboard.openModal('customReportModal');
}

function exportAllReports() {
    adminDashboard.showNotification('Preparing all reports for export...', 'info');
    setTimeout(() => {
        adminDashboard.showNotification('All reports exported successfully! Download will start shortly.', 'success');
    }, 2500);
}

function generateSpecificReport(type) {
    const reportTypes = {
        'incident': 'Incident Analysis Report',
        'user': 'User Activity Report', 
        'resource': 'Resource Utilization Report',
        'performance': 'Performance Metrics Report',
        'financial': 'Financial Summary Report',
        'custom': 'Custom Report Builder'
    };
    
    const reportName = reportTypes[type] || 'Report';
    adminDashboard.showNotification(`Generating ${reportName}...`, 'info');
    
    setTimeout(() => {
        adminDashboard.showNotification(`${reportName} generated successfully!`, 'success');
        // Refresh recent reports to show the new report
        adminDashboard.loadRecentReports();
    }, 3000);
}

function updateResponseChart(period) {
    adminDashboard.showNotification(`Updating chart for ${period} view...`, 'info');
    
    // Update chart data based on period
    const chartData = {
        'weekly': {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            response: [15, 12, 18, 10, 14, 16, 11],
            resolved: [8, 12, 6, 15, 10, 7, 14]
        },
        'monthly': {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            response: [13, 15, 12, 16],
            resolved: [45, 52, 38, 48]
        },
        'yearly': {
            labels: ['Q1', 'Q2', 'Q3', 'Q4'],
            response: [14, 12, 15, 13],
            resolved: [180, 195, 165, 200]
        }
    };
    
    if (adminDashboard.charts && adminDashboard.charts.responseAnalytics && chartData[period]) {
        adminDashboard.charts.responseAnalytics.data.labels = chartData[period].labels;
        adminDashboard.charts.responseAnalytics.data.datasets[0].data = chartData[period].response;
        adminDashboard.charts.responseAnalytics.data.datasets[1].data = chartData[period].resolved;
        adminDashboard.charts.responseAnalytics.update();
        
        // Update button states
        document.querySelectorAll('[onclick^="updateResponseChart"]').forEach(btn => {
            btn.className = 'px-3 py-1 text-xs bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors';
        });
        event.target.className = 'px-3 py-1 text-xs bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors';
    }
    
    setTimeout(() => {
        adminDashboard.showNotification(`Chart updated for ${period} view`, 'success');
    }, 500);
}

function refreshEfficiencyMetrics() {
    adminDashboard.showNotification('Refreshing efficiency metrics...', 'info');
    
    // Generate new random data to simulate refresh
    const newData = [
        Math.floor(Math.random() * 20) + 80, // Response Time (80-100)
        Math.floor(Math.random() * 15) + 85, // Resource Utilization (85-100)
        Math.floor(Math.random() * 25) + 70, // Team Coordination (70-95)
        Math.floor(Math.random() * 20) + 80, // Communication (80-100)
        Math.floor(Math.random() * 25) + 75  // Recovery Rate (75-100)
    ];
    
    if (adminDashboard.charts && adminDashboard.charts.efficiencyMetrics) {
        adminDashboard.charts.efficiencyMetrics.data.datasets[0].data = newData;
        adminDashboard.charts.efficiencyMetrics.update();
    }
    
    setTimeout(() => {
        adminDashboard.showNotification('Efficiency metrics updated successfully!', 'success');
    }, 1000);
}

function refreshRecentReports() {
    adminDashboard.showNotification('Refreshing recent reports...', 'info');
    setTimeout(() => {
        adminDashboard.loadRecentReports();
        adminDashboard.showNotification('Recent reports refreshed!', 'success');
    }, 1000);
}

function viewReport(id) {
    adminDashboard.showNotification(`Opening report ${id} viewer...`, 'info');
    setTimeout(() => {
        adminDashboard.showNotification(`Report ${id} opened in viewer - detailed analysis and visualizations available`, 'success');
    }, 1000);
}

function downloadReport(id) {
    adminDashboard.showNotification(`Preparing report ${id} for download...`, 'info');
    setTimeout(() => {
        adminDashboard.showNotification(`Report ${id} downloaded successfully!`, 'success');
    }, 1500);
}

function shareReport(id) {
    adminDashboard.showNotification(`Opening sharing options for report ${id}...`, 'info');
    setTimeout(() => {
        adminDashboard.showNotification(`Sharing options opened - report ${id} can be shared via email or link`, 'success');
    }, 1000);
}

function previewCustomReport() {
    const reportName = document.getElementById('reportName').value;
    const reportType = document.getElementById('reportType').value;
    const dateRange = document.getElementById('dateRange').value;
    const outputFormat = document.getElementById('outputFormat').value;
    
    if (!reportName || !reportType) {
        adminDashboard.showNotification('Please fill in the required fields first', 'warning');
        return;
    }
    
    adminDashboard.showNotification('Generating report preview...', 'info');
    setTimeout(() => {
        adminDashboard.showNotification(`Preview: ${reportName} (${reportType}) for ${dateRange} in ${outputFormat} format`, 'success');
    }, 1500);
}

// Custom report form submission handler
document.addEventListener('DOMContentLoaded', function() {
    const customReportForm = document.getElementById('customReportForm');
    if (customReportForm) {
        customReportForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('reportName').value,
                type: document.getElementById('reportType').value,
                dateRange: document.getElementById('dateRange').value,
                outputFormat: document.getElementById('outputFormat').value,
                additionalFilters: document.getElementById('additionalFilters').value,
                scheduled: document.getElementById('scheduleReport').checked
            };
            
            // Get selected data sources
            const dataSources = [];
            document.querySelectorAll('#customReportModal input[type="checkbox"]:not(#scheduleReport)').forEach(checkbox => {
                if (checkbox.checked) {
                    dataSources.push(checkbox.nextElementSibling.textContent.trim());
                }
            });
            formData.dataSources = dataSources;
            
            adminDashboard.showNotification(`Generating custom report: ${formData.name}...`, 'info');
            
            setTimeout(() => {
                adminDashboard.showNotification(`Custom report "${formData.name}" generated successfully!`, 'success');
                adminDashboard.closeModal('customReportModal');
                document.getElementById('customReportForm').reset();
                adminDashboard.loadRecentReports();
            }, 3000);
        });
    }
});
