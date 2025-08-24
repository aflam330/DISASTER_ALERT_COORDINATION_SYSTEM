-- Disaster Response Hub Database Schema
-- MySQL Database Schema for Disaster Response Hub

-- Create database
CREATE DATABASE IF NOT EXISTS disaster_response_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE disaster_response_hub;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'government', 'ngo', 'volunteer', 'rescue', 'supplier', 'citizen', 'donor') NOT NULL,
    status ENUM('pending', 'active', 'suspended', 'inactive') DEFAULT 'pending',
    verification_token VARCHAR(64),
    reset_token VARCHAR(64),
    reset_token_expires DATETIME,
    last_login DATETIME,
    login_attempts INT DEFAULT 0,
    locked_until DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_status (status)
);

-- User profiles table
CREATE TABLE user_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    role VARCHAR(50) NOT NULL,
    profile_data JSON,
    avatar_url VARCHAR(255),
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_role (role)
);

-- Incidents table
CREATE TABLE incidents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    type ENUM('flood', 'earthquake', 'fire', 'storm', 'tsunami', 'landslide', 'drought', 'epidemic', 'other') NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    status ENUM('reported', 'verified', 'in_progress', 'resolved', 'closed') DEFAULT 'reported',
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    address TEXT,
    reported_by INT,
    verified_by INT,
    affected_area_km DECIMAL(10, 2),
    estimated_affected_population INT,
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verified_at DATETIME,
    resolved_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (reported_by) REFERENCES users(id),
    FOREIGN KEY (verified_by) REFERENCES users(id),
    INDEX idx_type (type),
    INDEX idx_severity (severity),
    INDEX idx_status (status),
    INDEX idx_location (location_lat, location_lng),
    INDEX idx_reported_at (reported_at)
);

-- Emergency alerts table
CREATE TABLE emergency_alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    incident_id INT,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('warning', 'alert', 'emergency', 'info') NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    target_roles JSON,
    target_locations JSON,
    status ENUM('active', 'expired', 'cancelled') DEFAULT 'active',
    expires_at DATETIME,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_type (type),
    INDEX idx_severity (severity),
    INDEX idx_status (status),
    INDEX idx_expires_at (expires_at)
);

-- Tasks table
CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    incident_id INT,
    type ENUM('rescue', 'medical', 'logistics', 'communication', 'assessment', 'coordination', 'other') NOT NULL,
    priority ENUM('low', 'medium', 'high', 'urgent') NOT NULL,
    status ENUM('pending', 'assigned', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
    assigned_to INT,
    assigned_by INT,
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    address TEXT,
    estimated_duration_hours INT,
    required_skills JSON,
    required_equipment JSON,
    deadline DATETIME,
    started_at DATETIME,
    completed_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (assigned_by) REFERENCES users(id),
    INDEX idx_type (type),
    INDEX idx_priority (priority),
    INDEX idx_status (status),
    INDEX idx_assigned_to (assigned_to),
    INDEX idx_deadline (deadline)
);

-- Resources table
CREATE TABLE resources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('medical', 'food', 'water', 'shelter', 'equipment', 'transport', 'communication', 'other') NOT NULL,
    category VARCHAR(100),
    description TEXT,
    quantity INT NOT NULL,
    unit VARCHAR(50),
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    address TEXT,
    supplier_id INT,
    status ENUM('available', 'in_use', 'depleted', 'maintenance') DEFAULT 'available',
    expiry_date DATE,
    cost_per_unit DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES users(id),
    INDEX idx_type (type),
    INDEX idx_status (status),
    INDEX idx_supplier_id (supplier_id),
    INDEX idx_location (location_lat, location_lng)
);

-- Resource requests table
CREATE TABLE resource_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    incident_id INT,
    requester_id INT,
    resource_id INT,
    quantity_requested INT NOT NULL,
    quantity_approved INT,
    priority ENUM('low', 'medium', 'high', 'urgent') NOT NULL,
    status ENUM('pending', 'approved', 'fulfilled', 'rejected', 'cancelled') DEFAULT 'pending',
    request_reason TEXT,
    approved_by INT,
    approved_at DATETIME,
    fulfilled_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE,
    FOREIGN KEY (requester_id) REFERENCES users(id),
    FOREIGN KEY (resource_id) REFERENCES resources(id),
    FOREIGN KEY (approved_by) REFERENCES users(id),
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_requester_id (requester_id)
);

-- Donations table
CREATE TABLE donations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    donor_id INT,
    incident_id INT,
    type ENUM('monetary', 'in_kind', 'service', 'equipment') NOT NULL,
    amount DECIMAL(12, 2),
    currency VARCHAR(3) DEFAULT 'BDT',
    description TEXT,
    status ENUM('pending', 'approved', 'received', 'utilized', 'rejected') DEFAULT 'pending',
    transaction_id VARCHAR(255),
    receipt_url VARCHAR(255),
    approved_by INT,
    approved_at DATETIME,
    received_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (donor_id) REFERENCES users(id),
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE SET NULL,
    FOREIGN KEY (approved_by) REFERENCES users(id),
    INDEX idx_type (type),
    INDEX idx_status (status),
    INDEX idx_donor_id (donor_id)
);

-- Policies table
CREATE TABLE policies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100),
    version VARCHAR(20),
    status ENUM('draft', 'pending', 'active', 'archived') DEFAULT 'draft',
    created_by INT,
    approved_by INT,
    approved_at DATETIME,
    effective_date DATE,
    expiry_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id),
    INDEX idx_status (status),
    INDEX idx_category (category),
    INDEX idx_effective_date (effective_date)
);

-- Reports table
CREATE TABLE reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type ENUM('incident', 'task', 'resource', 'donation', 'user', 'system') NOT NULL,
    content JSON,
    generated_by INT,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (generated_by) REFERENCES users(id),
    INDEX idx_type (type),
    INDEX idx_generated_at (generated_at)
);

-- Notifications table
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('info', 'warning', 'error', 'success') NOT NULL,
    related_type VARCHAR(50),
    related_id INT,
    read_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_read_at (read_at),
    INDEX idx_created_at (created_at)
);

-- Activity logs table
CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT,
    details JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created_at (created_at)
);

-- SOS alerts table
CREATE TABLE sos_alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    incident_id INT,
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    message TEXT,
    status ENUM('active', 'responded', 'resolved', 'false_alarm') DEFAULT 'active',
    responded_by INT,
    responded_at DATETIME,
    resolved_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE SET NULL,
    FOREIGN KEY (responded_by) REFERENCES users(id),
    INDEX idx_status (status),
    INDEX idx_user_id (user_id),
    INDEX idx_location (location_lat, location_lng)
);

-- Team assignments table
CREATE TABLE team_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    team_name VARCHAR(255) NOT NULL,
    incident_id INT,
    team_leader_id INT,
    members JSON,
    specialization VARCHAR(100),
    status ENUM('forming', 'active', 'completed', 'disbanded') DEFAULT 'forming',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE,
    FOREIGN KEY (team_leader_id) REFERENCES users(id),
    INDEX idx_team_name (team_name),
    INDEX idx_status (status),
    INDEX idx_incident_id (incident_id)
);

-- Communication logs table
CREATE TABLE communication_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT,
    receiver_id INT,
    message_type ENUM('sms', 'email', 'push', 'in_app') NOT NULL,
    subject VARCHAR(255),
    message TEXT NOT NULL,
    status ENUM('pending', 'sent', 'delivered', 'failed') DEFAULT 'pending',
    sent_at DATETIME,
    delivered_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id),
    FOREIGN KEY (receiver_id) REFERENCES users(id),
    INDEX idx_sender_id (sender_id),
    INDEX idx_receiver_id (receiver_id),
    INDEX idx_status (status),
    INDEX idx_sent_at (sent_at)
);

-- Insert default admin user
INSERT INTO users (name, email, phone, password, role, status, created_at) VALUES 
('System Administrator', 'admin@disasterresponsehub.org', '+8801234567890', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'active', NOW());

-- Insert sample data for testing
INSERT INTO incidents (title, description, type, severity, status, location_lat, location_lng, address, reported_by, reported_at) VALUES
('Flood in Coastal Region', 'Heavy rainfall causing flooding in coastal areas', 'flood', 'high', 'verified', 23.8103, 90.4125, 'Dhaka, Bangladesh', 1, NOW()),
('Earthquake in Northern Region', 'Magnitude 5.2 earthquake detected', 'earthquake', 'medium', 'in_progress', 24.3636, 88.6241, 'Rajshahi, Bangladesh', 1, NOW());

INSERT INTO emergency_alerts (title, message, type, severity, status, created_by, created_at) VALUES
('Flood Warning', 'Flood warning issued for coastal regions', 'warning', 'high', 'active', 1, NOW()),
('Earthquake Alert', 'Earthquake detected in northern region', 'alert', 'medium', 'active', 1, NOW());

-- Create indexes for better performance
CREATE INDEX idx_users_email_role ON users(email, role);
CREATE INDEX idx_incidents_type_severity ON incidents(type, severity);
CREATE INDEX idx_tasks_priority_status ON tasks(priority, status);
CREATE INDEX idx_resources_type_status ON resources(type, status);
CREATE INDEX idx_donations_type_status ON donations(type, status);

-- Create views for common queries
CREATE VIEW active_incidents AS
SELECT * FROM incidents WHERE status IN ('reported', 'verified', 'in_progress');

CREATE VIEW pending_tasks AS
SELECT * FROM tasks WHERE status = 'pending';

CREATE VIEW available_resources AS
SELECT * FROM resources WHERE status = 'available';

CREATE VIEW recent_alerts AS
SELECT * FROM emergency_alerts WHERE status = 'active' AND (expires_at IS NULL OR expires_at > NOW());

-- Create stored procedures
DELIMITER //

CREATE PROCEDURE GetNearbyResources(
    IN lat DECIMAL(10,8),
    IN lng DECIMAL(11,8),
    IN radius_km DECIMAL(10,2)
)
BEGIN
    SELECT *, 
           (6371 * acos(cos(radians(lat)) * cos(radians(location_lat)) * cos(radians(location_lng) - radians(lng)) + sin(radians(lat)) * sin(radians(location_lat)))) AS distance
    FROM resources 
    WHERE status = 'available'
    HAVING distance <= radius_km
    ORDER BY distance;
END //

CREATE PROCEDURE GetUserTasks(IN user_id INT)
BEGIN
    SELECT t.*, i.title as incident_title, i.type as incident_type
    FROM tasks t
    LEFT JOIN incidents i ON t.incident_id = i.id
    WHERE t.assigned_to = user_id
    ORDER BY t.priority DESC, t.created_at DESC;
END //

CREATE PROCEDURE GetIncidentSummary(IN incident_id INT)
BEGIN
    SELECT 
        i.*,
        COUNT(DISTINCT t.id) as total_tasks,
        COUNT(DISTINCT CASE WHEN t.status = 'completed' THEN t.id END) as completed_tasks,
        COUNT(DISTINCT r.id) as total_resources,
        COUNT(DISTINCT d.id) as total_donations,
        SUM(d.amount) as total_donations_amount
    FROM incidents i
    LEFT JOIN tasks t ON i.id = t.incident_id
    LEFT JOIN resource_requests rr ON i.id = rr.incident_id
    LEFT JOIN resources r ON rr.resource_id = r.id
    LEFT JOIN donations d ON i.id = d.incident_id
    WHERE i.id = incident_id
    GROUP BY i.id;
END //

DELIMITER ;

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON disaster_response_hub.* TO 'drh_user'@'localhost' IDENTIFIED BY 'your_password';
-- FLUSH PRIVILEGES;
