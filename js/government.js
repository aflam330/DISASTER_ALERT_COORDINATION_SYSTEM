class GovernmentDashboard {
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
            name: 'Government User',
            role: 'government',
            email: 'gov@drh.com',
            department: 'Emergency Management'
        };
        
        // Update UI with user info
        document.getElementById('userName').textContent = 'Government Dashboard';
        document.getElementById('userAvatar').textContent = 'G';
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
            
            // Demo data for government dashboard
            const demoData = {
                success: true,
                metrics: {
                    activeIncidents: 12,
                    pendingPolicies: 5,
                    activeTeams: 28,
                    resourceUtilization: 87
                },
                charts: {
                    incidentTrends: {
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                        data: [8, 12, 6, 15, 10, 12]
                    },
                    resourceAllocation: {
                        labels: ['Emergency Teams', 'Medical Supplies', 'Food & Water', 'Transportation', 'Equipment'],
                        data: [25, 20, 30, 15, 10]
                    },
                    responseAnalytics: {
                        labels: ['Emergency Response', 'Medical Aid', 'Evacuation', 'Relief Distribution'],
                        data: [15, 25, 18, 22]
                    },
                    efficiencyMetrics: {
                        labels: ['Response Time', 'Resource Utilization', 'Team Coordination', 'Communication', 'Recovery Rate'],
                        data: [85, 92, 78, 88, 82]
                    }
                },
                alerts: [
                    {
                        message: 'Flash flood warning issued for downtown area - immediate response required',
                        type: 'emergency',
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
            
            // Demo data for each section
            let demoData = {};
            
            switch (sectionName) {
                case 'policies':
                    demoData = [
                        {
                            id: 1,
                            title: 'Emergency Response Protocol',
                            category: 'emergency',
                            priority: 'high',
                            status: 'active',
                            description: 'Comprehensive protocol for emergency response coordination',
                            created_at: '2024-01-10'
                        },
                        {
                            id: 2,
                            title: 'Resource Allocation Guidelines',
                            category: 'relief',
                            priority: 'medium',
                            status: 'draft',
                            description: 'Guidelines for efficient resource allocation during disasters',
                            created_at: '2024-01-12'
                        },
                        {
                            id: 3,
                            title: 'Inter-Agency Communication Standards',
                            category: 'prevention',
                            priority: 'high',
                            status: 'review',
                            description: 'Standards for communication between government agencies',
                            created_at: '2024-01-08'
                        },
                        {
                            id: 4,
                            title: 'Community Recovery Framework',
                            category: 'recovery',
                            priority: 'medium',
                            status: 'active',
                            description: 'Framework for community recovery and rehabilitation',
                            created_at: '2024-01-05'
                        }
                    ];
                    break;
                    
                case 'relief':
                    demoData = [
                        {
                            id: 1,
                            title: 'Downtown Flood Relief',
                            description: 'Emergency relief operation for downtown flood victims',
                            location: 'Downtown District',
                            status: 'active',
                            team_count: 8,
                            resources_allocated: 15,
                            beneficiaries: 2500
                        },
                        {
                            id: 2,
                            title: 'Earthquake Recovery Support',
                            description: 'Recovery support for earthquake-affected areas',
                            location: 'Northern Region',
                            status: 'planning',
                            team_count: 12,
                            resources_allocated: 25,
                            beneficiaries: 5000
                        },
                        {
                            id: 3,
                            title: 'Medical Emergency Response',
                            description: 'Medical aid distribution and emergency care',
                            location: 'Central Hospital',
                            status: 'active',
                            team_count: 6,
                            resources_allocated: 10,
                            beneficiaries: 800
                        }
                    ];
                    break;
                    
                case 'assessment':
                    demoData = [
                        {
                            id: 1,
                            area: 'Downtown Commercial District',
                            type: 'Flood Damage Assessment',
                            priority: 'high',
                            status: 'completed',
                            assessed_by: 'Emergency Assessment Team Alpha',
                            completion_date: '2024-01-15',
                            findings: 'Severe infrastructure damage, immediate intervention required'
                        },
                        {
                            id: 2,
                            area: 'Residential Sector 7',
                            type: 'Structural Safety Assessment',
                            priority: 'medium',
                            status: 'in_progress',
                            assessed_by: 'Structural Engineering Team',
                            completion_date: null,
                            findings: 'Assessment ongoing, preliminary findings show moderate damage'
                        },
                        {
                            id: 3,
                            area: 'Industrial Zone B',
                            type: 'Environmental Impact Assessment',
                            priority: 'high',
                            status: 'pending',
                            assessed_by: 'Environmental Response Unit',
                            completion_date: null,
                            findings: 'Awaiting assessment team deployment'
                        }
                    ];
                    break;
                    
                case 'teams':
                    demoData = {
                        available: [
                            {
                                id: 1,
                                name: 'Emergency Response Team Alpha',
                                specialization: 'Search and Rescue',
                                member_count: 12,
                                status: 'available',
                                location: 'Central Station'
                            },
                            {
                                id: 2,
                                name: 'Medical Response Unit',
                                specialization: 'Emergency Medical Services',
                                member_count: 8,
                                status: 'available',
                                location: 'City Hospital'
                            },
                            {
                                id: 3,
                                name: 'Logistics Support Team',
                                specialization: 'Resource Distribution',
                                member_count: 15,
                                status: 'available',
                                location: 'Supply Depot'
                            }
                        ],
                        assignments: [
                            {
                                id: 1,
                                team_name: 'Emergency Response Team Beta',
                                incident_title: 'Downtown Flood Response',
                                status: 'active',
                                assigned_at: '2024-01-14',
                                location: 'Downtown District'
                            },
                            {
                                id: 2,
                                team_name: 'Hazmat Response Unit',
                                incident_title: 'Industrial Chemical Spill',
                                status: 'deployed',
                                assigned_at: '2024-01-13',
                                location: 'Industrial Zone'
                            }
                        ]
                    };
                    break;
                    
                case 'resources':
                    demoData = [
                        {
                            id: 1,
                            name: 'Emergency Food Supplies',
                            category: 'Food & Water',
                            available: 500,
                            in_use: 200,
                            total: 700,
                            location: 'Central Warehouse',
                            unit: 'packages'
                        },
                        {
                            id: 2,
                            name: 'Medical Equipment',
                            category: 'Medical',
                            available: 50,
                            in_use: 25,
                            total: 75,
                            location: 'Medical Supply Center',
                            unit: 'units'
                        },
                        {
                            id: 3,
                            name: 'Emergency Vehicles',
                            category: 'Transportation',
                            available: 15,
                            in_use: 8,
                            total: 23,
                            location: 'Motor Pool',
                            unit: 'vehicles'
                        },
                        {
                            id: 4,
                            name: 'Temporary Shelters',
                            category: 'Shelter',
                            available: 100,
                            in_use: 45,
                            total: 145,
                            location: 'Various Locations',
                            unit: 'units'
                        }
                    ];
                    break;
                    
                case 'communications':
                    demoData = [
                        {
                            id: 1,
                            subject: 'Emergency Alert: Flash Flood Warning',
                            message: 'Immediate evacuation required for downtown area due to flash flood risk. All residents should move to higher ground immediately.',
                            status: 'sent',
                            sent_at: '2024-01-15T10:30:00Z',
                            recipient_count: 15000,
                            type: 'emergency_alert'
                        },
                        {
                            id: 2,
                            subject: 'Relief Distribution Schedule Update',
                            message: 'Updated schedule for relief supply distribution at community centers. Please check the attached schedule for your area.',
                            status: 'sent',
                            sent_at: '2024-01-14T14:15:00Z',
                            recipient_count: 8500,
                            type: 'information'
                        },
                        {
                            id: 3,
                            subject: 'Volunteer Coordination Meeting',
                            message: 'Coordination meeting for volunteer teams scheduled for tomorrow at 9 AM at the Emergency Operations Center.',
                            status: 'draft',
                            sent_at: null,
                            recipient_count: 0,
                            type: 'coordination'
                        }
                    ];
                    break;
                    
                default:
                    return;
            }
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 500));
            
            this.displaySectionData(sectionName, demoData);
            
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
        if (metrics.pendingPolicies !== undefined) {
            document.getElementById('pendingPolicies').textContent = metrics.pendingPolicies;
        }
        if (metrics.activeTeams !== undefined) {
            document.getElementById('activeTeams').textContent = metrics.activeTeams;
        }
        if (metrics.resourceUtilization !== undefined) {
            document.getElementById('resourceUtilization').textContent = metrics.resourceUtilization + '%';
        }
    }

    initializeCharts(chartData) {
        // Incident Trends Chart
        const incidentCtx = document.getElementById('incidentChart');
        if (incidentCtx && chartData.incidentTrends) {
            if (this.charts.incident) {
                this.charts.incident.destroy();
            }
            
            this.charts.incident = new Chart(incidentCtx, {
                type: 'line',
                data: {
                    labels: chartData.incidentTrends.labels,
                    datasets: [{
                        label: 'Incidents',
                        data: chartData.incidentTrends.data,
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

        // Resource Allocation Chart
        const resourceCtx = document.getElementById('resourceChart');
        if (resourceCtx && chartData.resourceAllocation) {
            if (this.charts.resource) {
                this.charts.resource.destroy();
            }
            
            this.charts.resource = new Chart(resourceCtx, {
                type: 'doughnut',
                data: {
                    labels: chartData.resourceAllocation.labels,
                    datasets: [{
                        data: chartData.resourceAllocation.data,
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

        // Response Analytics Chart (for reports section)
        const responseCtx = document.getElementById('responseChart');
        if (responseCtx && chartData.responseAnalytics) {
            if (this.charts.response) {
                this.charts.response.destroy();
            }
            
            this.charts.response = new Chart(responseCtx, {
                type: 'bar',
                data: {
                    labels: chartData.responseAnalytics.labels,
                    datasets: [{
                        label: 'Response Time (minutes)',
                        data: chartData.responseAnalytics.data,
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

        // Efficiency Metrics Chart
        const efficiencyCtx = document.getElementById('efficiencyChart');
        if (efficiencyCtx && chartData.efficiencyMetrics) {
            if (this.charts.efficiency) {
                this.charts.efficiency.destroy();
            }
            
            this.charts.efficiency = new Chart(efficiencyCtx, {
                type: 'radar',
                data: {
                    labels: chartData.efficiencyMetrics.labels,
                    datasets: [{
                        label: 'Efficiency Score',
                        data: chartData.efficiencyMetrics.data,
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
            case 'policies':
                this.displayPolicies(data);
                break;
            case 'relief':
                this.displayReliefOperations(data);
                break;
            case 'assessment':
                this.displayAssessments(data);
                break;
            case 'teams':
                this.displayTeams(data);
                break;
            case 'resources':
                this.displayResources(data);
                break;
            case 'communications':
                this.displayCommunications(data);
                break;
        }
    }

    displayPolicies(policies) {
        const container = document.getElementById('policiesTable');
        if (!policies || policies.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No policies found</p>';
            return;
        }

        const table = `
            <table class="custom-table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${policies.map(policy => `
                        <tr>
                            <td>${policy.title}</td>
                            <td><span class="status-badge status-${policy.category}">${policy.category}</span></td>
                            <td><span class="status-badge status-${policy.priority}">${policy.priority}</span></td>
                            <td><span class="status-badge status-${policy.status}">${policy.status}</span></td>
                            <td>${new Date(policy.created_at).toLocaleDateString()}</td>
                            <td>
                                <button class="btn-custom btn-outline btn-sm" onclick="viewPolicy(${policy.id})">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn-custom btn-primary btn-sm" onclick="editPolicy(${policy.id})">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn-custom btn-danger btn-sm" onclick="deletePolicy(${policy.id})">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        container.innerHTML = table;
    }

    displayReliefOperations(operations) {
        const operationsContainer = document.getElementById('reliefOperations');
        const distributionContainer = document.getElementById('resourceDistribution');
        
        if (!operations || operations.length === 0) {
            operationsContainer.innerHTML = '<p class="text-gray-500 text-center py-8">No active relief operations</p>';
            return;
        }

        const operationsList = operations.map(op => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div class="flex-1">
                        <h4 class="font-semibold text-gray-900">${op.title}</h4>
                        <p class="text-sm text-gray-600 mb-2">${op.description}</p>
                        <div class="grid grid-cols-2 gap-2 text-xs">
                            <span class="text-gray-500"><i class="fas fa-map-marker-alt mr-1"></i>Location: ${op.location}</span>
                            <span class="text-gray-500"><i class="fas fa-users mr-1"></i>Teams: ${op.team_count}</span>
                            <span class="text-gray-500"><i class="fas fa-boxes mr-1"></i>Resources: ${op.resources_allocated}</span>
                            <span class="text-gray-500"><i class="fas fa-heart mr-1"></i>Beneficiaries: ${op.beneficiaries.toLocaleString()}</span>
                        </div>
                    </div>
                    <span class="status-badge status-${op.status} ml-4">${op.status}</span>
                </div>
                <div class="mt-3">
                    <div class="flex space-x-2">
                        <button class="btn-custom btn-primary btn-sm" onclick="viewReliefOperation(${op.id})">
                            <i class="fas fa-eye mr-1"></i>View Details
                        </button>
                        <button class="btn-custom btn-secondary btn-sm" onclick="updateReliefOperation(${op.id})">
                            <i class="fas fa-edit mr-1"></i>Update
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        operationsContainer.innerHTML = operationsList;

        // Add resource distribution data
        const distributionData = [
            { type: 'Food Packages', distributed: 2500, target: 3000, percentage: 83 },
            { type: 'Water Supplies', distributed: 1800, target: 2000, percentage: 90 },
            { type: 'Medical Kits', distributed: 450, target: 500, percentage: 90 },
            { type: 'Emergency Blankets', distributed: 1200, target: 1500, percentage: 80 },
            { type: 'Temporary Shelters', distributed: 85, target: 100, percentage: 85 }
        ];

        const distributionList = distributionData.map(item => `
            <div class="border-b border-gray-200 pb-3 mb-3 last:border-b-0">
                <div class="flex justify-between items-center mb-2">
                    <h5 class="font-medium text-gray-900">${item.type}</h5>
                    <span class="text-sm font-medium text-gray-600">${item.percentage}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                    <div class="bg-blue-600 h-2 rounded-full transition-all duration-300" style="width: ${item.percentage}%"></div>
                </div>
                <div class="flex justify-between text-xs text-gray-500">
                    <span>Distributed: ${item.distributed.toLocaleString()}</span>
                    <span>Target: ${item.target.toLocaleString()}</span>
                </div>
            </div>
        `).join('');

        distributionContainer.innerHTML = distributionList;
    }

    displayAssessments(assessments) {
        const container = document.getElementById('assessmentTable');
        if (!assessments || assessments.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No assessment reports found</p>';
            return;
        }

        const table = `
            <table class="custom-table">
                <thead>
                    <tr>
                        <th>Area</th>
                        <th>Type</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Assessed By</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${assessments.map(assessment => `
                        <tr>
                            <td>${assessment.area}</td>
                            <td>${assessment.type}</td>
                            <td><span class="status-badge status-${assessment.priority}">${assessment.priority}</span></td>
                            <td><span class="status-badge status-${assessment.status}">${assessment.status}</span></td>
                            <td>${assessment.assessed_by}</td>
                            <td>
                                <button class="btn-custom btn-outline btn-sm" onclick="viewAssessment(${assessment.id})">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn-custom btn-primary btn-sm" onclick="editAssessment(${assessment.id})">
                                    <i class="fas fa-edit"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        container.innerHTML = table;
    }

    displayTeams(teams) {
        const availableContainer = document.getElementById('availableTeams');
        const assignmentsContainer = document.getElementById('teamAssignments');

        if (teams.available) {
            const availableList = teams.available.map(team => `
                <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                    <div class="flex justify-between items-center">
                        <div>
                            <h4 class="font-semibold text-gray-900">${team.name}</h4>
                            <p class="text-sm text-gray-600">${team.specialization}</p>
                            <p class="text-xs text-gray-500">Members: ${team.member_count}</p>
                        </div>
                        <button class="btn-custom btn-primary btn-sm" onclick="assignTeam(${team.id})">
                            Assign
                        </button>
                    </div>
                </div>
            `).join('');
            availableContainer.innerHTML = availableList;
        }

        if (teams.assignments) {
            const assignmentsList = teams.assignments.map(assignment => `
                <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                    <div class="flex justify-between items-center">
                        <div>
                            <h4 class="font-semibold text-gray-900">${assignment.team_name}</h4>
                            <p class="text-sm text-gray-600">Assigned to: ${assignment.incident_title}</p>
                            <p class="text-xs text-gray-500">Since: ${new Date(assignment.assigned_at).toLocaleDateString()}</p>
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
                        <th>In Use</th>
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
                            <td>${resource.in_use}</td>
                            <td>${resource.location}</td>
                            <td>
                                <button class="btn-custom btn-outline btn-sm" onclick="viewResource(${resource.id})">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn-custom btn-primary btn-sm" onclick="allocateResource(${resource.id})">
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

    displayCommunications(communications) {
        const container = document.getElementById('communicationsList');
        if (!communications || communications.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No communications found</p>';
            return;
        }

        const communicationsList = communications.map(comm => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${comm.subject}</h4>
                        <p class="text-sm text-gray-600">${comm.message}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Sent: ${new Date(comm.sent_at).toLocaleString()}</span>
                            <span class="text-xs text-gray-500">Recipients: ${comm.recipient_count}</span>
                        </div>
                    </div>
                    <span class="status-badge status-${comm.status}">${comm.status}</span>
                </div>
            </div>
        `).join('');

        container.innerHTML = communicationsList;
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
function createPolicy() {
    document.getElementById('policyModal').classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

async function savePolicy() {
    const title = document.getElementById('policyTitle').value;
    const category = document.getElementById('policyCategory').value;
    const description = document.getElementById('policyDescription').value;
    const priority = document.getElementById('policyPriority').value;

    if (!title || !category || !description || !priority) {
        dashboard.showNotification('Please fill in all fields', 'error');
        return;
    }

    try {
        const response = await fetch('../api/government/policies.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                title,
                category,
                description,
                priority
            })
        });

        const data = await response.json();

        if (data.success) {
            dashboard.showNotification('Policy created successfully', 'success');
            closeModal('policyModal');
            document.getElementById('policyForm').reset();
            dashboard.loadSectionData('policies');
        } else {
            dashboard.showNotification(data.message || 'Failed to create policy', 'error');
        }
    } catch (error) {
        console.error('Save policy error:', error);
        dashboard.showNotification('Failed to create policy', 'error');
    }
}

function coordinateRelief() {
    dashboard.showSection('relief');
}

function assessNeeds() {
    dashboard.showSection('assessment');
}

function allocateTeams() {
    dashboard.showSection('teams');
}

function sendCommunication() {
    openModal('communicationModal');
}

function createAssessment() {
    openModal('assessmentModal');
}

// Modal form submission functions
function sendCommunicationMessage() {
    const subject = document.getElementById('commSubject').value;
    const type = document.getElementById('commType').value;
    const audience = document.getElementById('commAudience').value;
    const message = document.getElementById('commMessage').value;
    const priority = document.getElementById('commPriority').value;

    if (!subject || !type || !audience || !message || !priority) {
        dashboard.showNotification('Please fill in all fields', 'error');
        return;
    }

    dashboard.showNotification('Sending communication...', 'info');
    
    setTimeout(() => {
        dashboard.showNotification(`Communication sent successfully to ${audience}!`, 'success');
        closeModal('communicationModal');
        document.getElementById('communicationForm').reset();
        dashboard.loadSectionData('communications');
    }, 2000);
}

function saveAssessment() {
    const area = document.getElementById('assessmentArea').value;
    const type = document.getElementById('assessmentType').value;
    const priority = document.getElementById('assessmentPriority').value;
    const team = document.getElementById('assessmentTeam').value;
    const description = document.getElementById('assessmentDescription').value;

    if (!area || !type || !priority || !team || !description) {
        dashboard.showNotification('Please fill in all fields', 'error');
        return;
    }

    dashboard.showNotification('Creating assessment...', 'info');
    
    setTimeout(() => {
        dashboard.showNotification('Assessment created successfully!', 'success');
        closeModal('assessmentModal');
        document.getElementById('assessmentForm').reset();
        dashboard.loadSectionData('assessment');
    }, 1500);
}

// CRUD Operations for Policies
function viewPolicy(id) {
    dashboard.showNotification(`Viewing policy ${id} details...`, 'info');
    setTimeout(() => {
        dashboard.showNotification(`Policy ${id}: Emergency Response Protocol - Active status with high priority`, 'success');
    }, 1000);
}

function editPolicy(id) {
    dashboard.showNotification(`Loading policy ${id} for editing...`, 'info');
    // Pre-populate modal with existing data
    setTimeout(() => {
        document.getElementById('policyTitle').value = 'Emergency Response Protocol';
        document.getElementById('policyCategory').value = 'emergency';
        document.getElementById('policyPriority').value = 'high';
        document.getElementById('policyDescription').value = 'Comprehensive protocol for emergency response coordination';
        document.getElementById('policyModal').classList.add('show');
    }, 500);
}

function deletePolicy(id) {
    if (confirm('Are you sure you want to delete this policy? This action cannot be undone.')) {
        dashboard.showNotification(`Deleting policy ${id}...`, 'info');
        setTimeout(() => {
            dashboard.showNotification('Policy deleted successfully!', 'success');
            dashboard.loadSectionData('policies');
        }, 1000);
    }
}

// Relief Operations
function viewReliefOperation(id) {
    dashboard.showNotification(`Viewing relief operation ${id} details...`, 'info');
    setTimeout(() => {
        dashboard.showNotification(`Relief Operation ${id}: Downtown Flood Relief - 8 teams deployed, 2,500 beneficiaries served`, 'success');
    }, 1000);
}

function updateReliefOperation(id) {
    dashboard.showNotification(`Updating relief operation ${id}...`, 'info');
    setTimeout(() => {
        dashboard.showNotification('Relief operation updated successfully!', 'success');
        dashboard.loadSectionData('relief');
    }, 1500);
}

// Assessment Operations
function viewAssessment(id) {
    dashboard.showNotification(`Viewing assessment ${id} details...`, 'info');
    setTimeout(() => {
        dashboard.showNotification(`Assessment ${id}: Downtown Commercial District - Flood damage assessment completed`, 'success');
    }, 1000);
}

function editAssessment(id) {
    dashboard.showNotification(`Loading assessment ${id} for editing...`, 'info');
    setTimeout(() => {
        dashboard.showNotification('Assessment editing feature will open form modal', 'info');
    }, 1000);
}

// Team Management
function assignTeam(id) {
    dashboard.showNotification(`Assigning team ${id} to incident...`, 'info');
    setTimeout(() => {
        dashboard.showNotification('Team assigned successfully to active incident!', 'success');
        dashboard.loadSectionData('teams');
    }, 1500);
}

// Resource Management
function viewResource(id) {
    dashboard.showNotification(`Viewing resource ${id} details...`, 'info');
    setTimeout(() => {
        dashboard.showNotification(`Resource ${id}: Emergency Food Supplies - 500 available, 200 in use`, 'success');
    }, 1000);
}

function allocateResource(id) {
    dashboard.showNotification(`Allocating resource ${id}...`, 'info');
    setTimeout(() => {
        dashboard.showNotification('Resource allocated to relief operation successfully!', 'success');
        dashboard.loadSectionData('resources');
    }, 1500);
}

// Enhanced modal functionality
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        // Focus on first input field
        const firstInput = modal.querySelector('input, select, textarea');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    }
}

// Enhanced notification system for specific actions
function showActionNotification(action, type = 'info') {
    const messages = {
        'policy_created': 'New disaster response policy created successfully!',
        'relief_coordinated': 'Relief coordination initiated for affected areas',
        'assessment_started': 'Needs assessment process has been started',
        'teams_allocated': 'Response teams have been allocated to incidents',
        'communication_sent': 'Emergency communication sent to all stakeholders',
        'resource_allocated': 'Resources have been allocated to relief operations'
    };
    
    const message = messages[action] || `${action} completed successfully`;
    dashboard.showNotification(message, type);
}

// Initialize dashboard
const dashboard = new GovernmentDashboard();
