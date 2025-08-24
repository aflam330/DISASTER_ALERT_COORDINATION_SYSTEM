<?php
require_once '../../config/database.php';

// Check authentication
$payload = requireAuth();

// Check if user is admin
if ($payload['role'] !== 'admin') {
    sendError('Access denied. Admin privileges required.', 403);
}

try {
    $database = new Database();
    $db = $database->getConnection();
    
    // Get dashboard metrics
    $metrics = getDashboardMetrics($db);
    
    // Get chart data
    $charts = getChartData($db);
    
    // Log activity
    logActivity("Admin dashboard accessed by user ID: {$payload['user_id']}", 'INFO');
    
    // Send success response
    sendSuccess([
        'metrics' => $metrics,
        'charts' => $charts
    ], 'Dashboard data retrieved successfully');
    
} catch (PDOException $e) {
    logActivity("Database error in admin dashboard: " . $e->getMessage(), 'ERROR');
    sendError('Database error occurred', 500);
} catch (Exception $e) {
    logActivity("Unexpected error in admin dashboard: " . $e->getMessage(), 'ERROR');
    sendError('An unexpected error occurred', 500);
}

function getDashboardMetrics($db) {
    $metrics = [];
    
    // Active incidents
    $query = "SELECT COUNT(*) as count FROM incidents WHERE status IN ('reported', 'verified', 'in_progress')";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $metrics['activeIncidents'] = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    // Active users
    $query = "SELECT COUNT(*) as count FROM users WHERE status = 'active'";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $metrics['activeUsers'] = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    // Pending tasks
    $query = "SELECT COUNT(*) as count FROM tasks WHERE status = 'pending'";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $metrics['pendingTasks'] = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    // Available resources
    $query = "SELECT COUNT(*) as count FROM resources WHERE status = 'available'";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $metrics['availableResources'] = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    return $metrics;
}

function getChartData($db) {
    $charts = [];
    
    // Incident trends (last 6 months)
    $query = "SELECT 
                DATE_FORMAT(reported_at, '%Y-%m') as month,
                COUNT(*) as count
              FROM incidents 
              WHERE reported_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
              GROUP BY DATE_FORMAT(reported_at, '%Y-%m')
              ORDER BY month";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    $incidentData = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $charts['incidents'] = [
        'labels' => array_column($incidentData, 'month'),
        'data' => array_column($incidentData, 'count')
    ];
    
    // User activity by role
    $query = "SELECT 
                role,
                COUNT(*) as count
              FROM users 
              WHERE status = 'active'
              GROUP BY role
              ORDER BY count DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    $userData = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $charts['users'] = [
        'labels' => array_column($userData, 'role'),
        'data' => array_column($userData, 'count')
    ];
    
    return $charts;
}
?>
