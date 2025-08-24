<?php
require_once '../../config/database.php';

// Check rate limiting
$client_ip = getClientIP();
if (!checkRateLimit($client_ip)) {
    sendError('Rate limit exceeded. Please try again later.', 429);
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

// Validate required fields
$required_fields = ['email', 'password', 'role'];
if (!validateRequiredFields($input, $required_fields)) {
    sendError('Missing required fields: email, password, role');
}

// Sanitize inputs
$email = sanitizeInput($input['email']);
$password = $input['password'];
$role = sanitizeInput($input['role']);

// Validate email
if (!validateEmail($email)) {
    sendError('Invalid email format');
}

// Validate role
$valid_roles = ['admin', 'government', 'ngo', 'volunteer', 'rescue', 'supplier', 'citizen', 'donor'];
if (!in_array($role, $valid_roles)) {
    sendError('Invalid role specified');
}

try {
    $database = new Database();
    $db = $database->getConnection();
    
    // Check if user exists
    $query = "SELECT id, name, email, password, role, status, last_login, created_at 
              FROM users 
              WHERE email = :email AND role = :role AND status = 'active'";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':role', $role);
    $stmt->execute();
    
    if ($stmt->rowCount() == 0) {
        logActivity("Failed login attempt for email: $email, role: $role", 'WARNING');
        sendError('Invalid credentials or account not found');
    }
    
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Verify password
    if (!verifyPassword($password, $user['password'])) {
        logActivity("Failed login attempt for user ID: {$user['id']}", 'WARNING');
        sendError('Invalid credentials');
    }
    
    // Update last login
    $update_query = "UPDATE users SET last_login = NOW() WHERE id = :id";
    $update_stmt = $db->prepare($update_query);
    $update_stmt->bindParam(':id', $user['id']);
    $update_stmt->execute();
    
    // Generate JWT token
    $token_payload = [
        'user_id' => $user['id'],
        'email' => $user['email'],
        'role' => $user['role'],
        'name' => $user['name']
    ];
    
    $token = generateJWT($token_payload);
    
    // Remove password from user data
    unset($user['password']);
    
    // Log successful login
    logActivity("Successful login for user ID: {$user['id']}, role: {$user['role']}", 'INFO');
    
    // Send success response
    sendSuccess([
        'user' => $user,
        'token' => $token
    ], 'Login successful');
    
} catch (PDOException $e) {
    logActivity("Database error during login: " . $e->getMessage(), 'ERROR');
    sendError('Database error occurred', 500);
} catch (Exception $e) {
    logActivity("Unexpected error during login: " . $e->getMessage(), 'ERROR');
    sendError('An unexpected error occurred', 500);
}
?>
