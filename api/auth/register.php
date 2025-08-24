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
$required_fields = ['name', 'email', 'phone', 'role', 'password'];
if (!validateRequiredFields($input, $required_fields)) {
    sendError('Missing required fields: name, email, phone, role, password');
}

// Sanitize inputs
$name = sanitizeInput($input['name']);
$email = sanitizeInput($input['email']);
$phone = sanitizeInput($input['phone']);
$role = sanitizeInput($input['role']);
$password = $input['password'];

// Validate email
if (!validateEmail($email)) {
    sendError('Invalid email format');
}

// Validate phone number (basic validation)
if (!preg_match('/^[+]?[\d\s\-\(\)]{10,}$/', $phone)) {
    sendError('Invalid phone number format');
}

// Validate role
$valid_roles = ['government', 'ngo', 'volunteer', 'rescue', 'supplier', 'citizen', 'donor'];
if (!in_array($role, $valid_roles)) {
    sendError('Invalid role specified');
}

// Validate password strength
if (strlen($password) < PASSWORD_MIN_LENGTH) {
    sendError('Password must be at least ' . PASSWORD_MIN_LENGTH . ' characters long');
}

// Check if password contains at least one letter and one number
if (!preg_match('/[A-Za-z]/', $password) || !preg_match('/[0-9]/', $password)) {
    sendError('Password must contain at least one letter and one number');
}

try {
    $database = new Database();
    $db = $database->getConnection();
    
    // Check if email already exists
    $check_query = "SELECT id FROM users WHERE email = :email";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(':email', $email);
    $check_stmt->execute();
    
    if ($check_stmt->rowCount() > 0) {
        sendError('Email address is already registered');
    }
    
    // Check if phone already exists
    $check_phone_query = "SELECT id FROM users WHERE phone = :phone";
    $check_phone_stmt = $db->prepare($check_phone_query);
    $check_phone_stmt->bindParam(':phone', $phone);
    $check_phone_stmt->execute();
    
    if ($check_phone_stmt->rowCount() > 0) {
        sendError('Phone number is already registered');
    }
    
    // Hash password
    $hashed_password = hashPassword($password);
    
    // Generate verification token
    $verification_token = generateToken(32);
    
    // Insert new user
    $insert_query = "INSERT INTO users (name, email, phone, password, role, verification_token, status, created_at) 
                     VALUES (:name, :email, :phone, :password, :role, :verification_token, 'pending', NOW())";
    
    $insert_stmt = $db->prepare($insert_query);
    $insert_stmt->bindParam(':name', $name);
    $insert_stmt->bindParam(':email', $email);
    $insert_stmt->bindParam(':phone', $phone);
    $insert_stmt->bindParam(':password', $hashed_password);
    $insert_stmt->bindParam(':role', $role);
    $insert_stmt->bindParam(':verification_token', $verification_token);
    
    if ($insert_stmt->execute()) {
        $user_id = $db->lastInsertId();
        
        // Create user profile based on role
        $this->createUserProfile($db, $user_id, $role, $input);
        
        // Send verification email
        $this->sendVerificationEmail($email, $name, $verification_token);
        
        // Log registration
        logActivity("New user registration: ID $user_id, Email: $email, Role: $role", 'INFO');
        
        // Send success response
        sendSuccess([
            'user_id' => $user_id,
            'email' => $email,
            'role' => $role
        ], 'Registration successful. Please check your email for verification.');
        
    } else {
        sendError('Failed to create user account');
    }
    
} catch (PDOException $e) {
    logActivity("Database error during registration: " . $e->getMessage(), 'ERROR');
    sendError('Database error occurred', 500);
} catch (Exception $e) {
    logActivity("Unexpected error during registration: " . $e->getMessage(), 'ERROR');
    sendError('An unexpected error occurred', 500);
}

function createUserProfile($db, $user_id, $role, $input) {
    $profile_data = [
        'user_id' => $user_id,
        'role' => $role,
        'created_at' => date('Y-m-d H:i:s')
    ];
    
    // Add role-specific fields
    switch ($role) {
        case 'government':
            $profile_data['department'] = $input['department'] ?? '';
            $profile_data['position'] = $input['position'] ?? '';
            $profile_data['authority_level'] = $input['authority_level'] ?? 'basic';
            break;
            
        case 'ngo':
            $profile_data['organization'] = $input['organization'] ?? '';
            $profile_data['position'] = $input['position'] ?? '';
            $profile_data['specialization'] = $input['specialization'] ?? '';
            break;
            
        case 'volunteer':
            $profile_data['skills'] = $input['skills'] ?? '';
            $profile_data['availability'] = $input['availability'] ?? 'full-time';
            $profile_data['experience_level'] = $input['experience_level'] ?? 'beginner';
            break;
            
        case 'rescue':
            $profile_data['team_name'] = $input['team_name'] ?? '';
            $profile_data['specialization'] = $input['specialization'] ?? '';
            $profile_data['equipment'] = $input['equipment'] ?? '';
            break;
            
        case 'supplier':
            $profile_data['company_name'] = $input['company_name'] ?? '';
            $profile_data['supply_type'] = $input['supply_type'] ?? '';
            $profile_data['capacity'] = $input['capacity'] ?? '';
            break;
            
        case 'citizen':
            $profile_data['address'] = $input['address'] ?? '';
            $profile_data['emergency_contact'] = $input['emergency_contact'] ?? '';
            $profile_data['medical_info'] = $input['medical_info'] ?? '';
            break;
            
        case 'donor':
            $profile_data['organization'] = $input['organization'] ?? '';
            $profile_data['donation_type'] = $input['donation_type'] ?? 'monetary';
            $profile_data['preferred_causes'] = $input['preferred_causes'] ?? '';
            break;
    }
    
    // Insert into user_profiles table
    $profile_query = "INSERT INTO user_profiles (user_id, role, profile_data, created_at) 
                      VALUES (:user_id, :role, :profile_data, :created_at)";
    
    $profile_stmt = $db->prepare($profile_query);
    $profile_stmt->bindParam(':user_id', $profile_data['user_id']);
    $profile_stmt->bindParam(':role', $profile_data['role']);
    $profile_stmt->bindParam(':profile_data', json_encode($profile_data));
    $profile_stmt->bindParam(':created_at', $profile_data['created_at']);
    $profile_stmt->execute();
}

function sendVerificationEmail($email, $name, $token) {
    if (!EMAIL_NOTIFICATION_ENABLED) {
        return;
    }
    
    $verification_url = APP_URL . "/verify.php?token=" . $token;
    
    $subject = "Verify your Disaster Response Hub account";
    $message = "
    <html>
    <body>
        <h2>Welcome to Disaster Response Hub!</h2>
        <p>Dear $name,</p>
        <p>Thank you for registering with Disaster Response Hub. To complete your registration, please click the link below to verify your email address:</p>
        <p><a href='$verification_url'>Verify Email Address</a></p>
        <p>If the link doesn't work, copy and paste this URL into your browser:</p>
        <p>$verification_url</p>
        <p>This link will expire in 24 hours.</p>
        <p>Best regards,<br>Disaster Response Hub Team</p>
    </body>
    </html>
    ";
    
    $headers = "MIME-Version: 1.0" . "\r\n";
    $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
    $headers .= "From: " . SMTP_FROM_NAME . " <" . SMTP_FROM_EMAIL . ">" . "\r\n";
    
    mail($email, $subject, $message, $headers);
}
?>
