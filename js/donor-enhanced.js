class DonorDashboard {
    constructor() {
        this.currentUser = null;
        this.charts = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadDashboardData();
        this.startAutoRefresh();
    }

    setupEventListeners() {
        // Navigation event listeners
        document.querySelectorAll('.sidebar-nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.showSection(section);
            });
        });

        // Notification button
        const notificationsBtn = document.getElementById('notificationsBtn');
        if (notificationsBtn) {
            notificationsBtn.addEventListener('click', () => {
                this.showNotification('Notifications feature coming soon!', 'info');
            });
        }
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.add('hidden');
            section.classList.remove('active');
        });

        // Show selected section
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.remove('hidden');
            targetSection.classList.add('active');
        }

        // Update navigation
        document.querySelectorAll('.sidebar-nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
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
                                image: 'https://via.placeholder.com/300x200/10B981/ffffff?text=Success+Story',
                                date: '2024-01-12'
                            },
                            {
                                title: 'Medical Supplies Delivered',
                                description: 'Your contribution helped deliver critical medical supplies to remote areas affected by the earthquake.',
                                image: 'https://via.placeholder.com/300x200/10B981/ffffff?text=Medical+Aid',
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
                            image: 'https://via.placeholder.com/400x250/10B981/ffffff?text=Winter+Relief',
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
                            image: 'https://via.placeholder.com/400x250/10B981/ffffff?text=School+Build',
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
                            downloads: 45,
                            description: 'Comprehensive overview of all donations made in 2024'
                        },
                        {
                            id: 2,
                            title: 'Q4 Impact Summary',
                            type: 'quarterly',
                            date: '2024-01-10',
                            size: '1.8 MB',
                            downloads: 32,
                            description: 'Detailed impact analysis for Q4 2024'
                        },
                        {
                            id: 3,
                            title: 'Emergency Response Report',
                            type: 'special',
                            date: '2024-01-08',
                            size: '3.1 MB',
                            downloads: 67,
                            description: 'Special report on emergency response campaigns'
                        },
                        {
                            id: 4,
                            title: 'Tax Deduction Summary',
                            type: 'tax',
                            date: '2024-01-05',
                            size: '1.2 MB',
                            downloads: 89,
                            description: 'Tax-deductible donations summary for filing'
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
        if (!container) return;

        container.innerHTML = `
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Impact</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                        ${donations.map(donation => `
                            <tr class="hover:bg-gray-50 transition-colors">
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="font-medium text-gray-900">${donation.campaign}</div>
                                    <div class="text-sm text-gray-500">Receipt: ${donation.receipt}</div>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="text-lg font-bold text-green-600">$${donation.amount.toLocaleString()}</div>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    ${new Date(donation.date).toLocaleDateString()}
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                        donation.status === 'completed' ? 'bg-green-100 text-green-800' : 
                                        'bg-yellow-100 text-yellow-800'
                                    }">
                                        ${donation.status}
                                    </span>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="text-sm text-gray-900 max-w-xs">${donation.impact}</div>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button onclick="viewDonationDetails(${donation.id})" class="text-blue-600 hover:text-blue-900 mr-3 hover:scale-105 transition-transform">
                                        <i class="fas fa-eye"></i> View
                                    </button>
                                    <button onclick="downloadReceipt('${donation.receipt}')" class="text-green-600 hover:text-green-900 hover:scale-105 transition-transform">
                                        <i class="fas fa-download"></i> Receipt
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    displayFundraising(campaigns) {
        const container = document.getElementById('campaignsList');
        if (!container) return;

        container.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                ${campaigns.map(campaign => {
                    const progress = (campaign.raised / campaign.goal) * 100;
                    return `
                        <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all hover:scale-105">
                            <div class="flex justify-between items-start mb-4">
                                <h4 class="text-lg font-semibold text-gray-900">${campaign.title}</h4>
                                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    campaign.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                                }">
                                    ${campaign.status}
                                </span>
                            </div>
                            <p class="text-gray-600 mb-4">${campaign.description}</p>
                            
                            <div class="mb-4">
                                <div class="flex justify-between text-sm mb-1">
                                    <span>Progress</span>
                                    <span>${progress.toFixed(1)}%</span>
                                </div>
                                <div class="w-full bg-gray-200 rounded-full h-3">
                                    <div class="bg-gradient-to-r from-green-500 to-emerald-600 h-3 rounded-full transition-all duration-500" style="width: ${progress}%"></div>
                                </div>
                            </div>
                            
                            <div class="grid grid-cols-3 gap-4 text-center mb-4">
                                <div>
                                    <div class="text-lg font-bold text-green-600">$${campaign.raised.toLocaleString()}</div>
                                    <div class="text-xs text-gray-500">Raised</div>
                                </div>
                                <div>
                                    <div class="text-lg font-bold text-blue-600">${campaign.donors}</div>
                                    <div class="text-xs text-gray-500">Donors</div>
                                </div>
                                <div>
                                    <div class="text-lg font-bold text-orange-600">${campaign.daysLeft}</div>
                                    <div class="text-xs text-gray-500">Days Left</div>
                                </div>
                            </div>
                            
                            <div class="flex space-x-2">
                                <button onclick="donateToCampaign(${campaign.id})" class="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-all hover:scale-105">
                                    <i class="fas fa-heart mr-2"></i>Donate
                                </button>
                                <button onclick="shareCampaign(${campaign.id})" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all hover:scale-105">
                                    <i class="fas fa-share"></i>
                                </button>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    displayTransparency(data) {
        // Update allocation chart
        const allocationCtx = document.getElementById('allocationChart');
        if (allocationCtx && data.allocation) {
            if (this.charts.allocation) {
                this.charts.allocation.destroy();
            }
            
            this.charts.allocation = new Chart(allocationCtx, {
                type: 'doughnut',
                data: {
                    labels: data.allocation.labels,
                    datasets: [{
                        data: data.allocation.data,
                        backgroundColor: [
                            '#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#6B7280'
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

        // Update expense breakdown
        const expenseContainer = document.getElementById('expenseBreakdown');
        if (expenseContainer && data.expenses) {
            expenseContainer.innerHTML = `
                <div class="space-y-4">
                    ${data.expenses.map(expense => `
                        <div class="flex items-center justify-between">
                            <div class="flex-1">
                                <div class="flex justify-between mb-1">
                                    <span class="text-sm font-medium text-gray-900">${expense.category}</span>
                                    <span class="text-sm text-gray-600">${expense.percentage}%</span>
                                </div>
                                <div class="w-full bg-gray-200 rounded-full h-3">
                                    <div class="bg-gradient-to-r from-green-500 to-emerald-600 h-3 rounded-full transition-all duration-500" style="width: ${expense.percentage}%"></div>
                                </div>
                            </div>
                            <div class="ml-4 text-lg font-semibold text-gray-900">
                                $${expense.amount.toLocaleString()}
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
    }

    displayImpact(data) {
        const container = document.getElementById('impactMetrics');
        if (!container) return;

        container.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                ${data.metrics.map(metric => `
                    <div class="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition-all hover:scale-105">
                        <i class="fas ${metric.icon} text-4xl ${metric.color} mb-4 animate-float"></i>
                        <div class="text-3xl font-bold text-gray-900 mb-2" data-count="${metric.value}">${metric.value.toLocaleString()}</div>
                        <div class="text-gray-600">${metric.label}</div>
                    </div>
                `).join('')}
            </div>
            
            <div class="mt-8">
                <h4 class="text-xl font-semibold mb-6">Success Stories</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    ${data.stories.map(story => `
                        <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all hover:scale-105">
                            <img src="${story.image}" alt="${story.title}" class="w-full h-48 object-cover">
                            <div class="p-6">
                                <h5 class="text-lg font-semibold mb-2">${story.title}</h5>
                                <p class="text-gray-600 mb-4">${story.description}</p>
                                <div class="text-sm text-gray-500">
                                    <i class="fas fa-calendar mr-1"></i>
                                    ${new Date(story.date).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        // Animate counters
        document.querySelectorAll('[data-count]').forEach(element => {
            this.animateCounter(element);
        });
    }

    displayCampaigns(campaigns) {
        const container = document.getElementById('availableCampaigns');
        if (!container) return;

        container.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                ${campaigns.map(campaign => {
                    const progress = (campaign.raised / campaign.goal) * 100;
                    return `
                        <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all hover:scale-105">
                            <img src="${campaign.image}" alt="${campaign.title}" class="w-full h-48 object-cover">
                            <div class="p-6">
                                <div class="flex justify-between items-start mb-3">
                                    <h4 class="text-xl font-semibold text-gray-900">${campaign.title}</h4>
                                    <span class="inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                                        campaign.status === 'active' ? 'bg-green-100 text-green-800' : 
                                        'bg-blue-100 text-blue-800'
                                    }">
                                        ${campaign.status}
                                    </span>
                                </div>
                                <p class="text-gray-600 mb-4">${campaign.description}</p>
                                
                                <div class="mb-4">
                                    <div class="flex justify-between text-sm mb-2">
                                        <span>$${campaign.raised.toLocaleString()} raised</span>
                                        <span>$${campaign.goal.toLocaleString()} goal</span>
                                    </div>
                                    <div class="w-full bg-gray-200 rounded-full h-3">
                                        <div class="bg-gradient-to-r from-green-500 to-emerald-600 h-3 rounded-full transition-all duration-500" style="width: ${progress}%"></div>
                                    </div>
                                    <div class="text-sm text-gray-500 mt-1">${progress.toFixed(1)}% funded by ${campaign.donors} donors</div>
                                </div>
                                
                                <div class="flex justify-between items-center">
                                    <div class="text-sm text-gray-500">
                                        <i class="fas fa-calendar mr-1"></i>
                                        Ends: ${new Date(campaign.endDate).toLocaleDateString()}
                                    </div>
                                    <div class="flex space-x-2">
                                        <button onclick="viewCampaignDetails(${campaign.id})" class="text-blue-600 hover:text-blue-800 hover:scale-110 transition-transform">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                        <button onclick="shareCampaign(${campaign.id})" class="text-green-600 hover:text-green-800 hover:scale-110 transition-transform">
                                            <i class="fas fa-share"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    displayReports(reports) {
        const container = document.getElementById('reportOptions');
        if (!container) return;

        container.innerHTML = `
            <div class="space-y-4">
                ${reports.map(report => `
                    <div class="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all hover:scale-105">
                        <div class="flex items-start justify-between">
                            <div class="flex-1">
                                <div class="flex items-center mb-3">
                                    <i class="fas ${this.getReportIcon(report.type)} text-2xl mr-3"></i>
                                    <div>
                                        <h4 class="text-lg font-semibold text-gray-900">${report.title}</h4>
                                        <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${this.getReportTypeColor(report.type)}">${report.type}</span>
                                    </div>
                                </div>
                                <p class="text-sm text-gray-600 mb-3">${report.description}</p>
                                <div class="flex items-center text-sm text-gray-500 space-x-4">
                                    <span><i class="fas fa-calendar mr-1"></i>${new Date(report.date).toLocaleDateString()}</span>
                                    <span><i class="fas fa-file mr-1"></i>${report.size}</span>
                                    <span><i class="fas fa-download mr-1"></i>${report.downloads} downloads</span>
                                </div>
                            </div>
                            <div class="flex flex-col items-center space-y-2 ml-4">
                                <button onclick="previewReport(${report.id})" class="w-full text-blue-600 hover:text-white hover:bg-blue-600 px-4 py-2 rounded-lg border border-blue-600 transition-all hover:scale-105">
                                    <i class="fas fa-eye mr-1"></i>Preview
                                </button>
                                <button onclick="downloadReport(${report.id})" class="w-full text-green-600 hover:text-white hover:bg-green-600 px-4 py-2 rounded-lg border border-green-600 transition-all hover:scale-105">
                                    <i class="fas fa-download mr-1"></i>Download
                                </button>
                                <button onclick="shareReport(${report.id})" class="w-full text-purple-600 hover:text-white hover:bg-purple-600 px-4 py-2 rounded-lg border border-purple-600 transition-all hover:scale-105">
                                    <i class="fas fa-share mr-1"></i>Share
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
                
                <div class="mt-6 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                    <h4 class="text-lg font-semibold text-green-800 mb-3">Generate New Report</h4>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <button onclick="generateCustomReport('monthly')" class="bg-white hover:bg-green-100 text-green-700 px-4 py-3 rounded-lg border border-green-300 transition-all hover:scale-105">
                            <i class="fas fa-chart-line mb-2 block text-lg"></i>
                            <span class="text-sm">Monthly Report</span>
                        </button>
                        <button onclick="generateCustomReport('impact')" class="bg-white hover:bg-blue-100 text-blue-700 px-4 py-3 rounded-lg border border-blue-300 transition-all hover:scale-105">
                            <i class="fas fa-heart mb-2 block text-lg"></i>
                            <span class="text-sm">Impact Report</span>
                        </button>
                        <button onclick="generateCustomReport('tax')" class="bg-white hover:bg-purple-100 text-purple-700 px-4 py-3 rounded-lg border border-purple-300 transition-all hover:scale-105">
                            <i class="fas fa-receipt mb-2 block text-lg"></i>
                            <span class="text-sm">Tax Report</span>
                        </button>
                        <button onclick="generateCustomReport('custom')" class="bg-white hover:bg-orange-100 text-orange-700 px-4 py-3 rounded-lg border border-orange-300 transition-all hover:scale-105">
                            <i class="fas fa-cog mb-2 block text-lg"></i>
                            <span class="text-sm">Custom Report</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    getReportIcon(type) {
        const icons = {
            'annual': 'fa-file-chart-line text-blue-500',
            'quarterly': 'fa-file-chart-pie text-green-500',
            'special': 'fa-file-exclamation text-orange-500',
            'tax': 'fa-file-invoice-dollar text-purple-500'
        };
        return icons[type] || 'fa-file-pdf text-red-500';
    }

    getReportTypeColor(type) {
        const colors = {
            'annual': 'bg-blue-100 text-blue-800',
            'quarterly': 'bg-green-100 text-green-800',
            'special': 'bg-orange-100 text-orange-800',
            'tax': 'bg-purple-100 text-purple-800'
        };
        return colors[type] || 'bg-gray-100 text-gray-800';
    }

    displayProfile(data) {
        const container = document.getElementById('profileInfo');
        if (!container) return;

        container.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <!-- Personal Information -->
                <div class="space-y-6">
                    <div>
                        <h4 class="text-lg font-semibold mb-4 text-green-700">Personal Information</h4>
                        <div class="space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input type="text" value="${data.personal.name}" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input type="email" value="${data.personal.email}" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                <input type="tel" value="${data.personal.phone}" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <textarea rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all">${data.personal.address}</textarea>
                            </div>
                        </div>
                    </div>
                    
                    <div>
                        <h4 class="text-lg font-semibold mb-4 text-green-700">Preferences</h4>
                        <div class="space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Notification Preferences</label>
                                <div class="space-y-2">
                                    <label class="flex items-center">
                                        <input type="checkbox" ${data.preferences.notifications.email ? 'checked' : ''} class="rounded text-green-600 focus:ring-green-500">
                                        <span class="ml-2 text-sm text-gray-700">Email notifications</span>
                                    </label>
                                    <label class="flex items-center">
                                        <input type="checkbox" ${data.preferences.notifications.sms ? 'checked' : ''} class="rounded text-green-600 focus:ring-green-500">
                                        <span class="ml-2 text-sm text-gray-700">SMS notifications</span>
                                    </label>
                                    <label class="flex items-center">
                                        <input type="checkbox" ${data.preferences.notifications.push ? 'checked' : ''} class="rounded text-green-600 focus:ring-green-500">
                                        <span class="ml-2 text-sm text-gray-700">Push notifications</span>
                                    </label>
                                </div>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Donation Frequency</label>
                                <select class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all">
                                    <option value="one-time" ${data.preferences.donationFrequency === 'one-time' ? 'selected' : ''}>One-time</option>
                                    <option value="monthly" ${data.preferences.donationFrequency === 'monthly' ? 'selected' : ''}>Monthly</option>
                                    <option value="quarterly" ${data.preferences.donationFrequency === 'quarterly' ? 'selected' : ''}>Quarterly</option>
                                    <option value="annually" ${data.preferences.donationFrequency === 'annually' ? 'selected' : ''}>Annually</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Statistics -->
                <div class="space-y-6">
                    <div>
                        <h4 class="text-lg font-semibold mb-4 text-green-700">Your Impact</h4>
                        <div class="grid grid-cols-2 gap-4">
                            <div class="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg text-center border border-green-200">
                                <div class="text-2xl font-bold text-green-600">$${data.stats.totalDonations.toLocaleString()}</div>
                                <div class="text-sm text-gray-600">Total Donated</div>
                            </div>
                            <div class="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg text-center border border-blue-200">
                                <div class="text-2xl font-bold text-blue-600">${data.stats.donationCount}</div>
                                <div class="text-sm text-gray-600">Donations Made</div>
                            </div>
                            <div class="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg text-center border border-purple-200">
                                <div class="text-2xl font-bold text-purple-600">${data.stats.impactScore}%</div>
                                <div class="text-sm text-gray-600">Impact Score</div>
                            </div>
                            <div class="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-lg text-center border border-yellow-200">
                                <div class="text-2xl font-bold text-yellow-600">${data.stats.badgesEarned}</div>
                                <div class="text-sm text-gray-600">Badges Earned</div>
                            </div>
                        </div>
                    </div>
                    
                    <div>
                        <h4 class="text-lg font-semibold mb-4 text-green-700">Preferred Causes</h4>
                        <div class="flex flex-wrap gap-2">
                            ${data.preferences.preferredCauses.map(cause => `
                                <span class="px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 rounded-full text-sm border border-green-200">${cause}</span>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div>
                        <h4 class="text-lg font-semibold mb-4 text-green-700">Member Since</h4>
                        <div class="flex items-center text-gray-600 bg-gray-50 p-3 rounded-lg">
                            <i class="fas fa-calendar mr-2 text-green-600"></i>
                            ${new Date(data.personal.memberSince).toLocaleDateString()}
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="mt-8 pt-6 border-t border-gray-200">
                <div class="flex space-x-4">
                    <button onclick="updateProfile()" class="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white px-6 py-2 rounded-lg transition-all hover:scale-105">
                        <i class="fas fa-save mr-2"></i>Save Changes
                    </button>
                    <button onclick="resetProfile()" class="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-6 py-2 rounded-lg transition-all hover:scale-105">
                        <i class="fas fa-undo mr-2"></i>Reset
                    </button>
                </div>
            </div>
        `;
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
                        tension: 0.4,
                        fill: true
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
        if (impactCtx && chartData.campaignTypes) {
            if (this.charts.impact) {
                this.charts.impact.destroy();
            }
            
            this.charts.impact = new Chart(impactCtx, {
                type: 'doughnut',
                data: {
                    labels: chartData.campaignTypes.labels,
                    datasets: [{
                        data: chartData.campaignTypes.data,
                        backgroundColor: [
                            '#059669',
                            '#0284c7',
                            '#dc2626',
                            '#ea580c',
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
    }

    checkEmergencyAlerts(alerts) {
        if (alerts && alerts.length > 0) {
            const alertBanner = document.getElementById('emergencyAlert');
            const alertMessage = document.getElementById('alertMessage');
            
            if (alertBanner && alertMessage) {
                alertMessage.textContent = alerts[0].message;
                alertBanner.classList.remove('hidden');
            }
        }
    }

    animateCounter(element) {
        const finalValue = parseInt(element.getAttribute('data-count')) || 0;
        const duration = 2000;
        const increment = finalValue / (duration / 50);
        let currentValue = 0;
        
        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= finalValue) {
                currentValue = finalValue;
                clearInterval(timer);
            }
            element.textContent = Math.floor(currentValue).toLocaleString();
        }, 50);
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            if (show) {
                overlay.classList.remove('hidden');
            } else {
                overlay.classList.add('hidden');
            }
        }
    }

    showNotification(message, type = 'info', duration = 4000) {
        if (window.universalEnhancer) {
            window.universalEnhancer.showNotification(message, type, duration);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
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
        if (window.universalEnhancer) {
            window.universalEnhancer.showNotification('Donation form opened!', 'success');
        }
    }
}

function viewImpact() {
    dashboard.showSection('impact');
}

function viewTransparency() {
    dashboard.showSection('transparency');
}

function downloadReport() {
    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification('Generating donation report...', 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification('Report downloaded successfully!', 'success');
        }, 2000);
    }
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
    buttons.forEach(btn => {
        btn.classList.remove('bg-green-500', 'text-white');
        btn.classList.add('bg-green-100', 'text-green-800');
    });
    event.target.classList.add('bg-green-500', 'text-white');
    event.target.classList.remove('bg-green-100', 'text-green-800');
}

function donateToCampaign(campaignId) {
    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification(`Opening donation form for campaign ${campaignId}...`, 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification('Donation form opened successfully!', 'success');
        }, 1000);
    }
}

function shareCampaign(campaignId) {
    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification(`Sharing campaign ${campaignId}...`, 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification('Campaign shared successfully!', 'success');
        }, 1000);
    }
}

function viewDonationDetails(id) {
    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification(`Loading donation details for ID: ${id}...`, 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification('Donation details loaded successfully!', 'success');
        }, 1000);
    }
}

function downloadReceipt(receiptId) {
    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification(`Downloading receipt ${receiptId}...`, 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification(`Receipt ${receiptId} downloaded successfully!`, 'success');
        }, 1500);
    }
}

function viewCampaignDetails(campaignId) {
    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification(`Loading campaign details for ID: ${campaignId}...`, 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification('Campaign details loaded successfully!', 'success');
        }, 1000);
    }
}

function previewReport(reportId) {
    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification(`Opening report preview for ID: ${reportId}...`, 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification('Report preview opened successfully!', 'success');
        }, 1000);
    }
}

function updateProfile() {
    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification('Updating profile...', 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification('Profile updated successfully!', 'success');
        }, 1500);
    }
}

function resetProfile() {
    if (confirm('Are you sure you want to reset your profile changes?')) {
        if (window.universalEnhancer) {
            window.universalEnhancer.showNotification('Profile reset successfully!', 'success');
        }
        dashboard.loadSectionData('profile');
    }
}

function submitDonation() {
    const amount = document.getElementById('donationAmount').value;
    const type = document.getElementById('donationType').value;
    const message = document.getElementById('donationMessage').value;
    const anonymous = document.getElementById('donationAnonymous').checked;

    if (!amount || !type) {
        if (window.universalEnhancer) {
            window.universalEnhancer.showNotification('Please fill in all required fields', 'error');
        }
        return;
    }

    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification('Processing donation...', 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification(`Donation of $${amount} submitted successfully!`, 'success');
            closeModal('donationModal');
            document.getElementById('donationForm').reset();
            dashboard.loadSectionData('donations');
        }, 2000);
    }
}

function shareReport(reportId) {
    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification(`Sharing report ${reportId}...`, 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification('Report shared successfully!', 'success');
        }, 1000);
    }
}

function generateCustomReport(type) {
    if (window.universalEnhancer) {
        window.universalEnhancer.showNotification(`Generating ${type} report...`, 'info');
        setTimeout(() => {
            window.universalEnhancer.showNotification(`${type.charAt(0).toUpperCase() + type.slice(1)} report generated successfully!`, 'success');
            dashboard.loadSectionData('reports');
        }, 2500);
    }
}

// Initialize dashboard
const dashboard = new DonorDashboard();
