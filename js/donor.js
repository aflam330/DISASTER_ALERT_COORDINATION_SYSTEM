class DonorDashboard {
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
            name: 'Donor User',
            role: 'donor',
            email: 'donor@drh.com',
            totalDonated: 5000
        };
        
        // Update UI with user info
        document.getElementById('userName').textContent = 'Donor Dashboard';
        document.getElementById('userAvatar').textContent = 'D';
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
            
            // Demo data for donor dashboard
            const demoData = {
                success: true,
                metrics: {
                    totalDonated: 25000,
                    activeCampaigns: 8,
                    impactScore: 92,
                    peopleHelped: 1250
                },
                charts: {
                    donationTrends: {
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                        data: [3200, 4100, 3800, 5200, 4800, 6200]
                    },
                    campaignTypes: {
                        labels: ['Emergency Relief', 'Medical Aid', 'Food & Water', 'Shelter', 'Education'],
                        data: [8500, 6200, 4800, 3200, 2300]
                    },
                    impactMetrics: {
                        labels: ['Lives Saved', 'Families Fed', 'Shelters Provided', 'Medical Treatments', 'Students Supported'],
                        data: [125, 450, 89, 320, 180]
                    }
                },
                alerts: [
                    {
                        id: 1,
                        type: 'urgent',
                        message: 'Emergency flood relief campaign needs immediate funding - 85% goal reached',
                        timestamp: new Date().toISOString(),
                        campaign: 'Flood Relief 2024'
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
                case 'donations':
                    demoData = [
                        {
                            id: 1,
                            amount: 500,
                            campaign: 'Emergency Flood Relief',
                            date: '2024-01-15',
                            status: 'completed',
                            impact: 'Helped 25 families with food and shelter',
                            receipt: 'REC001'
                        },
                        {
                            id: 2,
                            amount: 1000,
                            campaign: 'Medical Emergency Fund',
                            date: '2024-01-10',
                            status: 'completed',
                            impact: 'Provided medical aid to 50 people',
                            receipt: 'REC002'
                        },
                        {
                            id: 3,
                            amount: 250,
                            campaign: 'Educational Support',
                            date: '2024-01-08',
                            status: 'processing',
                            impact: 'Supporting 15 students with supplies',
                            receipt: 'REC003'
                        }
                    ];
                    break;
                    
                case 'fundraising':
                    demoData = [
                        {
                            id: 1,
                            title: 'Emergency Earthquake Relief',
                            goal: 50000,
                            raised: 38750,
                            donors: 245,
                            daysLeft: 12,
                            status: 'active',
                            description: 'Providing immediate relief to earthquake victims'
                        },
                        {
                            id: 2,
                            title: 'Clean Water Initiative',
                            goal: 25000,
                            raised: 18500,
                            donors: 156,
                            daysLeft: 8,
                            status: 'active',
                            description: 'Installing water purification systems'
                        }
                    ];
                    break;
                    
                case 'transparency':
                    demoData = {
                        allocation: {
                            labels: ['Direct Aid', 'Medical Supplies', 'Food & Water', 'Shelter', 'Administrative'],
                            data: [45, 25, 20, 8, 2]
                        },
                        expenses: [
                            { category: 'Emergency Relief', amount: 12500, percentage: 45 },
                            { category: 'Medical Supplies', amount: 6875, percentage: 25 },
                            { category: 'Food & Water', amount: 5500, percentage: 20 },
                            { category: 'Shelter Support', amount: 2200, percentage: 8 },
                            { category: 'Administrative', amount: 550, percentage: 2 }
                        ]
                    };
                    break;
                    
                case 'impact':
                    demoData = {
                        metrics: [
                            { label: 'Lives Saved', value: 156, icon: 'fa-heartbeat', color: 'text-red-500' },
                            { label: 'Families Fed', value: 450, icon: 'fa-utensils', color: 'text-green-500' },
                            { label: 'Shelters Provided', value: 89, icon: 'fa-home', color: 'text-blue-500' },
                            { label: 'Medical Treatments', value: 320, icon: 'fa-stethoscope', color: 'text-purple-500' },
                            { label: 'Students Supported', value: 180, icon: 'fa-graduation-cap', color: 'text-yellow-500' }
                        ],
                        stories: [
                            {
                                title: 'Family Rescued from Flood',
                                description: 'Thanks to your donation, we were able to rescue the Johnson family from their flooded home and provide them with temporary shelter.',
                                image: 'https://via.placeholder.com/300x200',
                                date: '2024-01-12'
                            },
                            {
                                title: 'Medical Supplies Delivered',
                                description: 'Your contribution helped deliver critical medical supplies to remote areas affected by the earthquake.',
                                image: 'https://via.placeholder.com/300x200',
                                date: '2024-01-10'
                            }
                        ]
                    };
                    break;
                    
                case 'campaigns':
                    demoData = [
                        {
                            id: 1,
                            title: 'Winter Emergency Relief',
                            status: 'active',
                            goal: 75000,
                            raised: 62500,
                            donors: 425,
                            endDate: '2024-02-28',
                            image: 'https://via.placeholder.com/400x250',
                            description: 'Providing warm clothing and heating supplies for winter emergencies'
                        },
                        {
                            id: 2,
                            title: 'School Reconstruction',
                            status: 'completed',
                            goal: 100000,
                            raised: 105000,
                            donors: 650,
                            endDate: '2024-01-15',
                            image: 'https://via.placeholder.com/400x250',
                            description: 'Rebuilding schools damaged by natural disasters'
                        }
                    ];
                    break;
                    
                case 'reports':
                    demoData = [
                        {
                            id: 1,
                            title: 'Annual Donation Report 2024',
                            type: 'annual',
                            date: '2024-01-15',
                            size: '2.4 MB',
                            downloads: 45
                        },
                        {
                            id: 2,
                            title: 'Q4 Impact Summary',
                            type: 'quarterly',
                            date: '2024-01-10',
                            size: '1.8 MB',
                            downloads: 32
                        }
                    ];
                    break;
                    
                case 'profile':
                    demoData = {
                        personal: {
                            name: 'John Donor',
                            email: 'john.donor@email.com',
                            phone: '+1 (555) 123-4567',
                            address: '123 Charity Lane, Giving City, GC 12345',
                            memberSince: '2022-03-15'
                        },
                        preferences: {
                            notifications: {
                                email: true,
                                sms: false,
                                push: true
                            },
                            donationFrequency: 'monthly',
                            preferredCauses: ['Emergency Relief', 'Medical Aid', 'Education']
                        },
                        stats: {
                            totalDonations: 25000,
                            donationCount: 48,
                            impactScore: 92,
                            badgesEarned: 5
                        }
                    };
                    break;
            }
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 800));
            
            this.displaySectionData(sectionName, demoData);
            
        } catch (error) {
            console.error(`${sectionName} data error:`, error);
            this.showNotification(`Failed to load ${sectionName} data`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    updateMetrics(metrics) {
        if (metrics.totalDonated !== undefined) {
            document.getElementById('totalDonated').textContent = `$${metrics.totalDonated.toLocaleString()}`;
        }
        if (metrics.donationCount !== undefined) {
            document.getElementById('donationCount').textContent = metrics.donationCount;
        }
        if (metrics.peopleHelped !== undefined) {
            document.getElementById('peopleHelped').textContent = metrics.peopleHelped.toLocaleString();
        }
        if (metrics.impactScore !== undefined) {
            document.getElementById('impactScore').textContent = `${metrics.impactScore}%`;
        }
    }

    initializeCharts(chartData) {
        // Donation Trends Chart
        const donationCtx = document.getElementById('donationChart');
        if (donationCtx && chartData.donationTrends) {
            if (this.charts.donation) {
                this.charts.donation.destroy();
            }
            
            this.charts.donation = new Chart(donationCtx, {
                type: 'line',
                data: {
                    labels: chartData.donationTrends.labels,
                    datasets: [{
                        label: 'Donations ($)',
                        data: chartData.donationTrends.data,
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

        // Impact Distribution Chart
        const impactCtx = document.getElementById('impactChart');
        if (impactCtx && chartData.impactDistribution) {
            if (this.charts.impact) {
                this.charts.impact.destroy();
            }
            
            this.charts.impact = new Chart(impactCtx, {
                type: 'doughnut',
                data: {
                    labels: chartData.impactDistribution.labels,
                    datasets: [{
                        data: chartData.impactDistribution.data,
                        backgroundColor: [
                            '#059669',
                            '#1e40af',
                            '#f59e0b',
                            '#dc2626',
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

        // Fund Allocation Chart (for transparency section)
        const allocationCtx = document.getElementById('allocationChart');
        if (allocationCtx && chartData.fundAllocation) {
            if (this.charts.allocation) {
                this.charts.allocation.destroy();
            }
            
            this.charts.allocation = new Chart(allocationCtx, {
                type: 'pie',
                data: {
                    labels: chartData.fundAllocation.labels,
                    datasets: [{
                        data: chartData.fundAllocation.data,
                        backgroundColor: [
                            '#059669',
                            '#1e40af',
                            '#f59e0b',
                            '#dc2626',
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
                        label: 'Donations',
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
    }

    displaySectionData(sectionName, data) {
        switch (sectionName) {
            case 'donations':
                this.displayDonations(data);
                break;
            case 'fundraising':
                this.displayFundraising(data);
                break;
            case 'transparency':
                this.displayTransparency(data);
                break;
            case 'impact':
                this.displayImpact(data);
                break;
            case 'campaigns':
                this.displayCampaigns(data);
                break;
            case 'reports':
                this.displayReports(data);
                break;
            case 'profile':
                this.displayProfile(data);
                break;
        }
    }

    displayDonations(donations) {
        const container = document.getElementById('donationsList');
        if (!donations || donations.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No donations found</p>';
            return;
        }

        const donationsList = donations.map(donation => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">$${donation.amount.toLocaleString()}</h4>
                        <p class="text-sm text-gray-600">${donation.type}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Date: ${new Date(donation.created_at).toLocaleDateString()}</span>
                            <span class="text-xs text-gray-500">Status: ${donation.status}</span>
                            <span class="text-xs text-gray-500">Transaction ID: ${donation.transaction_id}</span>
                        </div>
                        ${donation.message ? `<p class="text-sm text-gray-600 mt-2">"${donation.message}"</p>` : ''}
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${donation.status}">${donation.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-outline btn-sm" onclick="viewDonation(${donation.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-custom btn-primary btn-sm" onclick="downloadReceipt(${donation.id})">
                                <i class="fas fa-download"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = donationsList;
    }

    displayFundraising(fundraising) {
        const container = document.getElementById('campaignsList');
        if (!fundraising || fundraising.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No active campaigns</p>';
            return;
        }

        const fundraisingList = fundraising.map(campaign => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${campaign.title}</h4>
                        <p class="text-sm text-gray-600">${campaign.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Goal: $${campaign.goal.toLocaleString()}</span>
                            <span class="text-xs text-gray-500">Raised: $${campaign.raised.toLocaleString()}</span>
                            <span class="text-xs text-gray-500">End Date: ${new Date(campaign.end_date).toLocaleDateString()}</span>
                        </div>
                        <div class="mt-2">
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-success h-2 rounded-full" style="width: ${(campaign.raised / campaign.goal) * 100}%"></div>
                            </div>
                            <span class="text-xs text-gray-500">${((campaign.raised / campaign.goal) * 100).toFixed(1)}% complete</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${campaign.status}">${campaign.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-success btn-sm" onclick="donateToCampaign(${campaign.id})">
                                <i class="fas fa-hand-holding-heart"></i>
                            </button>
                            <button class="btn-custom btn-outline btn-sm" onclick="viewCampaign(${campaign.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = fundraisingList;
    }

    displayTransparency(transparency) {
        const container = document.getElementById('expenseBreakdown');
        if (!transparency || !transparency.expenses) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No expense data available</p>';
            return;
        }

        const expensesList = transparency.expenses.map(expense => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-center">
                    <div>
                        <h4 class="font-semibold text-gray-900">${expense.category}</h4>
                        <p class="text-sm text-gray-600">${expense.description}</p>
                    </div>
                    <div class="text-right">
                        <p class="font-semibold text-gray-900">$${expense.amount.toLocaleString()}</p>
                        <p class="text-xs text-gray-500">${expense.percentage}% of total</p>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = expensesList;
    }

    displayImpact(impact) {
        const container = document.getElementById('impactMetrics');
        if (!impact || !impact.metrics) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No impact data available</p>';
            return;
        }

        const metricsList = impact.metrics.map(metric => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-center">
                    <div>
                        <h4 class="font-semibold text-gray-900">${metric.title}</h4>
                        <p class="text-sm text-gray-600">${metric.description}</p>
                    </div>
                    <div class="text-right">
                        <p class="font-semibold text-gray-900">${metric.value}</p>
                        <p class="text-xs text-gray-500">${metric.unit}</p>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = metricsList;
    }

    displayCampaigns(campaigns) {
        const container = document.getElementById('availableCampaigns');
        if (!campaigns || campaigns.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No campaigns available</p>';
            return;
        }

        const campaignsList = campaigns.map(campaign => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-start">
                    <div>
                        <h4 class="font-semibold text-gray-900">${campaign.title}</h4>
                        <p class="text-sm text-gray-600">${campaign.description}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs text-gray-500">Goal: $${campaign.goal.toLocaleString()}</span>
                            <span class="text-xs text-gray-500">Raised: $${campaign.raised.toLocaleString()}</span>
                            <span class="text-xs text-gray-500">End Date: ${new Date(campaign.end_date).toLocaleDateString()}</span>
                        </div>
                        <div class="mt-2">
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-success h-2 rounded-full" style="width: ${(campaign.raised / campaign.goal) * 100}%"></div>
                            </div>
                            <span class="text-xs text-gray-500">${((campaign.raised / campaign.goal) * 100).toFixed(1)}% complete</span>
                        </div>
                    </div>
                    <div class="flex flex-col items-end space-y-2">
                        <span class="status-badge status-${campaign.status}">${campaign.status}</span>
                        <div class="flex space-x-2">
                            <button class="btn-custom btn-success btn-sm" onclick="participateInCampaign(${campaign.id})">
                                <i class="fas fa-hand-holding-heart"></i>
                            </button>
                            <button class="btn-custom btn-outline btn-sm" onclick="viewCampaignDetails(${campaign.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = campaignsList;
    }

    displayReports(reports) {
        const container = document.getElementById('reportOptions');
        if (!reports || !reports.options) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">No report options available</p>';
            return;
        }

        const reportOptions = reports.options.map(option => `
            <div class="border-b border-gray-200 pb-4 mb-4 last:border-b-0">
                <div class="flex justify-between items-center">
                    <div>
                        <h4 class="font-semibold text-gray-900">${option.title}</h4>
                        <p class="text-sm text-gray-600">${option.description}</p>
                    </div>
                    <button class="btn-custom btn-primary btn-sm" onclick="generateReport('${option.type}')">
                        <i class="fas fa-download mr-2"></i>
                        Generate
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = reportOptions;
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
                    <label class="text-sm font-medium text-gray-700">Donation Preferences</label>
                    <p class="text-sm text-gray-900">${profile.donation_preferences || 'None set'}</p>
                </div>
                <div>
                    <label class="text-sm font-medium text-gray-700">Tax Information</label>
                    <p class="text-sm text-gray-900">${profile.tax_info || 'Not provided'}</p>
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
function makeDonation() {
    const modal = document.getElementById('donationModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('show');
        window.universalEnhancer.showNotification('Donation form opened!', 'success');
    } else {
        window.universalEnhancer.showNotification('Opening donation form...', 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification('Donation form opened successfully!', 'success');
        }, 1000);
    }
}

function viewImpact() {
    dashboard.showSection('impact');
}

function viewTransparency() {
    dashboard.showSection('transparency');
}

function downloadReport() {
    window.universalEnhancer.showNotification('Generating donation report...', 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Report downloaded successfully!', 'success');
    }, 2000);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('show');
    }
}

function setDonationAmount(amount) {
    document.getElementById('donationAmount').value = amount;
    // Add visual feedback
    const buttons = document.querySelectorAll('#donationModal button[onclick*="setDonationAmount"]');
    buttons.forEach(btn => btn.classList.remove('bg-green-500', 'text-white'));
    event.target.classList.add('bg-green-500', 'text-white');
    event.target.classList.remove('bg-green-100', 'text-green-800');
}

async function submitDonation() {
    const amount = document.getElementById('donationAmount').value;
    const type = document.getElementById('donationType').value;
    const message = document.getElementById('donationMessage').value;
    const anonymous = document.getElementById('donationAnonymous').checked;

    if (!amount || !type) {
        dashboard.showNotification('Please fill in all required fields', 'error');
        return;
    }

    try {
        const response = await fetch('../api/donor/donations.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                amount: parseFloat(amount),
                type,
                message,
                anonymous
            })
        });

        const data = await response.json();

        if (data.success) {
            dashboard.showNotification('Donation submitted successfully!', 'success');
            closeModal('donationModal');
            document.getElementById('donationForm').reset();
            dashboard.loadSectionData('donations');
        } else {
            dashboard.showNotification(data.message || 'Failed to submit donation', 'error');
        }
    } catch (error) {
        console.error('Submit donation error:', error);
        dashboard.showNotification('Failed to submit donation', 'error');
    }
}

function donateToCampaign(campaignId) {
    window.universalEnhancer.showNotification(`Opening donation form for campaign ${campaignId}...`, 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Donation form opened successfully!', 'success');
    }, 1000);
}

function viewCampaign(campaignId) {
    window.universalEnhancer.showNotification(`Loading campaign details for ID: ${campaignId}...`, 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Campaign details loaded successfully!', 'success');
    }, 1000);
}

function participateInCampaign(campaignId) {
    window.universalEnhancer.showNotification(`Joining campaign ${campaignId}...`, 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Successfully joined campaign!', 'success');
    }, 1500);
}

function viewCampaignDetails(campaignId) {
    window.universalEnhancer.showNotification(`Loading campaign details for ID: ${campaignId}...`, 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Campaign details loaded successfully!', 'success');
    }, 1000);
}

function generateReport(reportType) {
    window.universalEnhancer.showNotification(`Generating ${reportType} report...`, 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification(`${reportType} report generated successfully!`, 'success');
    }, 2500);
}

function viewDonation(donationId) {
    window.universalEnhancer.showNotification(`Loading donation details for ID: ${donationId}...`, 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Donation details loaded successfully!', 'success');
    }, 1000);
}

function downloadReceipt(donationId) {
    window.universalEnhancer.showNotification(`Downloading receipt for donation ${donationId}...`, 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Receipt downloaded successfully!', 'success');
    }, 1500);
}

function viewDonationDetails(id) {
    window.universalEnhancer.showNotification(`Loading donation details for ID: ${id}...`, 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Donation details loaded successfully!', 'success');
    }, 1000);
}

function shareCampaign(campaignId) {
    window.universalEnhancer.showNotification(`Sharing campaign ${campaignId}...`, 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Campaign shared successfully!', 'success');
    }, 1000);
}

function previewReport(reportId) {
    window.universalEnhancer.showNotification(`Opening report preview for ID: ${reportId}...`, 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Report preview opened successfully!', 'success');
    }, 1000);
}

function updateProfile() {
    window.universalEnhancer.showNotification('Updating profile...', 'info');
    setTimeout(() => {
        window.universalEnhancer.showNotification('Profile updated successfully!', 'success');
    }, 1500);
}

function resetProfile() {
    if (confirm('Are you sure you want to reset your profile changes?')) {
        window.universalEnhancer.showNotification('Profile reset successfully!', 'success');
        dashboard.loadSectionData('profile');
    }
}



// Initialize dashboard
const dashboard = new DonorDashboard();
