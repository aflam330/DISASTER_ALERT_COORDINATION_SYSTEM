// Disaster Response Hub - Main JavaScript
class DisasterResponseHub {
    constructor() {
        this.currentUser = null;
        this.emergencyAlerts = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadEmergencyAlerts();
        this.startRealTimeUpdates();
        this.setupSmoothScrolling();
    }

    setupEventListeners() {
        // Login form
        document.getElementById('loginForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Register form
        document.getElementById('registerForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Emergency alert close
        document.getElementById('emergencyAlert')?.addEventListener('click', () => {
            this.hideEmergencyAlert();
        });

        // Real-time updates
        setInterval(() => {
            this.updateDashboard();
        }, 30000); // Update every 30 seconds
    }

    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // Modal Management
    openLoginModal() {
        document.getElementById('loginModal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    closeLoginModal() {
        document.getElementById('loginModal').classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    openRegisterModal() {
        document.getElementById('registerModal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    closeRegisterModal() {
        document.getElementById('registerModal').classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    switchToRegister() {
        this.closeLoginModal();
        this.openRegisterModal();
    }

    switchToLogin() {
        this.closeRegisterModal();
        this.openLoginModal();
    }

    // Authentication
    async handleLogin() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const role = document.getElementById('loginRole').value;

        if (!email || !password || !role) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        try {
            const response = await fetch('api/auth/login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password, role })
            });

            const data = await response.json();

            if (data.success) {
                this.currentUser = data.user;
                localStorage.setItem('user', JSON.stringify(data.user));
                localStorage.setItem('token', data.token);
                this.showNotification('Login successful!', 'success');
                this.closeLoginModal();
                this.redirectToDashboard(role);
            } else {
                this.showNotification(data.message || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification('Network error. Please try again.', 'error');
        }
    }

    async handleRegister() {
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const phone = document.getElementById('registerPhone').value;
        const role = document.getElementById('registerRole').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;

        if (!name || !email || !phone || !role || !password || !confirmPassword) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }

        if (password.length < 6) {
            this.showNotification('Password must be at least 6 characters', 'error');
            return;
        }

        try {
            const response = await fetch('api/auth/register.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, phone, role, password })
            });

            const data = await response.json();

            if (data.success) {
                this.showNotification('Registration successful! Please login.', 'success');
                this.closeRegisterModal();
                this.openLoginModal();
            } else {
                this.showNotification(data.message || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            this.showNotification('Network error. Please try again.', 'error');
        }
    }

    redirectToDashboard(role) {
        const dashboards = {
            'admin': 'dashboard/admin.html',
            'government': 'dashboard/government.html',
            'ngo': 'dashboard/ngo.html',
            'volunteer': 'dashboard/volunteer.html',
            'rescue': 'dashboard/rescue.html',
            'supplier': 'dashboard/supplier.html',
            'citizen': 'dashboard/citizen.html',
            'donor': 'dashboard/donor.html'
        };

        const dashboardUrl = dashboards[role];
        if (dashboardUrl) {
            window.location.href = dashboardUrl;
        }
    }

    // Emergency Alerts
    loadEmergencyAlerts() {
        // Simulate loading emergency alerts
        this.emergencyAlerts = [
            {
                id: 1,
                type: 'flood',
                message: 'Flood warning issued for coastal regions',
                severity: 'high',
                timestamp: new Date()
            },
            {
                id: 2,
                type: 'earthquake',
                message: 'Earthquake detected in northern region',
                severity: 'medium',
                timestamp: new Date(Date.now() - 300000)
            }
        ];

        this.checkForActiveAlerts();
    }

    checkForActiveAlerts() {
        const activeAlert = this.emergencyAlerts.find(alert => 
            alert.severity === 'high' && 
            (new Date() - alert.timestamp) < 3600000 // 1 hour
        );

        if (activeAlert) {
            this.showEmergencyAlert(activeAlert.message);
        }
    }

    showEmergencyAlert(message) {
        const alertElement = document.getElementById('emergencyAlert');
        const messageElement = document.getElementById('alertMessage');
        
        if (alertElement && messageElement) {
            messageElement.textContent = message;
            alertElement.classList.remove('hidden');
            
            // Auto-hide after 10 seconds
            setTimeout(() => {
                this.hideEmergencyAlert();
            }, 10000);
        }
    }

    hideEmergencyAlert() {
        const alertElement = document.getElementById('emergencyAlert');
        if (alertElement) {
            alertElement.classList.add('hidden');
        }
    }

    // Real-time Updates
    startRealTimeUpdates() {
        // Simulate real-time data updates
        setInterval(() => {
            this.updateEmergencyAlerts();
            this.updateSystemStatus();
        }, 60000); // Update every minute
    }

    updateEmergencyAlerts() {
        // Simulate new emergency alerts
        const random = Math.random();
        if (random < 0.1) { // 10% chance of new alert
            const newAlert = {
                id: Date.now(),
                type: ['flood', 'earthquake', 'fire', 'storm'][Math.floor(Math.random() * 4)],
                message: 'New emergency situation detected',
                severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
                timestamp: new Date()
            };
            
            this.emergencyAlerts.push(newAlert);
            if (newAlert.severity === 'high') {
                this.showEmergencyAlert(newAlert.message);
            }
        }
    }

    updateSystemStatus() {
        // Update system status indicators
        const statusIndicators = document.querySelectorAll('.status-indicator');
        statusIndicators.forEach(indicator => {
            const isOnline = Math.random() > 0.1; // 90% uptime
            indicator.className = `status-indicator ${isOnline ? 'online' : 'offline'}`;
        });
    }

    updateDashboard() {
        // Update dashboard metrics
        this.updateMetrics();
        this.updateCharts();
    }

    updateMetrics() {
        // Simulate updating key metrics
        const metrics = {
            activeIncidents: Math.floor(Math.random() * 50) + 10,
            activeVolunteers: Math.floor(Math.random() * 200) + 50,
            resourcesDeployed: Math.floor(Math.random() * 1000) + 200,
            responseTime: Math.floor(Math.random() * 30) + 5
        };

        // Update metric displays if they exist
        Object.keys(metrics).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.textContent = metrics[key];
            }
        });
    }

    updateCharts() {
        // Update charts and visualizations
        // This would integrate with Chart.js or similar library
    }

    // Utility Functions
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 transition-all duration-300 transform translate-x-full`;
        
        const colors = {
            success: 'bg-green-500 text-white',
            error: 'bg-red-500 text-white',
            warning: 'bg-yellow-500 text-black',
            info: 'bg-blue-500 text-white'
        };

        notification.className += ` ${colors[type]}`;
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'} mr-2"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 5000);
    }

    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // GPS and Location Services
    getCurrentLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    });
                },
                (error) => {
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // 5 minutes
                }
            );
        });
    }

    // SOS Functionality
    triggerSOS() {
        this.getCurrentLocation().then(location => {
            const sosData = {
                type: 'sos',
                location: location,
                timestamp: new Date(),
                userId: this.currentUser?.id
            };

            // Send SOS to server
            fetch('api/emergency/sos.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(sosData)
            }).then(response => response.json())
            .then(data => {
                if (data.success) {
                    this.showNotification('SOS sent successfully! Help is on the way.', 'success');
                } else {
                    this.showNotification('Failed to send SOS. Please try again.', 'error');
                }
            }).catch(error => {
                console.error('SOS error:', error);
                this.showNotification('Network error. Please try again.', 'error');
            });
        }).catch(error => {
            console.error('Location error:', error);
            this.showNotification('Unable to get location. Please enable GPS.', 'error');
        });
    }

    // Data Export
    exportData(type) {
        const data = this.getExportData(type);
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}_data_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    getExportData(type) {
        // Return different data based on type
        switch (type) {
            case 'incidents':
                return this.emergencyAlerts;
            case 'users':
                return []; // User data
            case 'resources':
                return []; // Resource data
            default:
                return {};
        }
    }
}

// Initialize the application
const drh = new DisasterResponseHub();

// Global functions for HTML onclick handlers
function openLoginModal() {
    drh.openLoginModal();
}

function closeLoginModal() {
    drh.closeLoginModal();
}

function openRegisterModal() {
    drh.openRegisterModal();
}

function closeRegisterModal() {
    drh.closeRegisterModal();
}

function switchToRegister() {
    drh.switchToRegister();
}

function switchToLogin() {
    drh.switchToLogin();
}

function scrollToSection(sectionId) {
    drh.scrollToSection(sectionId);
}

function triggerSOS() {
    drh.triggerSOS();
}

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', () => {
    const user = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (user && token) {
        drh.currentUser = JSON.parse(user);
        // Redirect to appropriate dashboard
        const userRole = drh.currentUser.role;
        if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
            drh.redirectToDashboard(userRole);
        }
    }
});

// Service Worker for offline functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
