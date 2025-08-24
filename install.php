<?php
// Disaster Response Hub Installation Script
error_reporting(E_ALL);
ini_set('display_errors', 1);

$step = isset($_GET['step']) ? (int)$_GET['step'] : 1;
$error = '';
$success = '';

// Handle form submissions
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    switch ($step) {
        case 1:
            // Database configuration
            $host = $_POST['db_host'] ?? 'localhost';
            $name = $_POST['db_name'] ?? 'disaster_response_hub';
            $username = $_POST['db_username'] ?? 'root';
            $password = $_POST['db_password'] ?? '';
            
            if (testDatabaseConnection($host, $name, $username, $password)) {
                // Save database config
                saveDatabaseConfig($host, $name, $username, $password);
                $step = 2;
                $success = 'Database connection successful!';
            } else {
                $error = 'Database connection failed. Please check your credentials.';
            }
            break;
            
        case 2:
            // Admin account setup
            $admin_name = $_POST['admin_name'] ?? '';
            $admin_email = $_POST['admin_email'] ?? '';
            $admin_password = $_POST['admin_password'] ?? '';
            
            if (empty($admin_name) || empty($admin_email) || empty($admin_password)) {
                $error = 'All fields are required.';
            } elseif (!filter_var($admin_email, FILTER_VALIDATE_EMAIL)) {
                $error = 'Please enter a valid email address.';
            } elseif (strlen($admin_password) < 6) {
                $error = 'Password must be at least 6 characters long.';
            } else {
                if (createAdminAccount($admin_name, $admin_email, $admin_password)) {
                    $step = 3;
                    $success = 'Admin account created successfully!';
                } else {
                    $error = 'Failed to create admin account.';
                }
            }
            break;
            
        case 3:
            // Final setup
            if (finalizeInstallation()) {
                $step = 4;
                $success = 'Installation completed successfully!';
            } else {
                $error = 'Failed to complete installation.';
            }
            break;
    }
}

function testDatabaseConnection($host, $name, $username, $password) {
    try {
        $pdo = new PDO("mysql:host=$host;dbname=$name", $username, $password);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return true;
    } catch (PDOException $e) {
        return false;
    }
}

function saveDatabaseConfig($host, $name, $username, $password) {
    $config = "<?php
// Database configuration for Disaster Response Hub
class Database {
    private \$host = '$host';
    private \$db_name = '$name';
    private \$username = '$username';
    private \$password = '$password';
    private \$conn;

    public function getConnection() {
        \$this->conn = null;

        try {
            \$this->conn = new PDO(
                \"mysql:host=\" . \$this->host . \";dbname=\" . \$this->db_name,
                \$this->username,
                \$this->password
            );
            \$this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            \$this->conn->exec(\"set names utf8\");
        } catch(PDOException \$exception) {
            echo \"Connection error: \" . \$exception->getMessage();
        }

        return \$this->conn;
    }
}
?>";
    
    file_put_contents('config/database.php', $config);
}

function createAdminAccount($name, $email, $password) {
    try {
        require_once 'config/database.php';
        $database = new Database();
        $db = $database->getConnection();
        
        $hashed_password = password_hash($password, PASSWORD_DEFAULT);
        
        $query = "INSERT INTO users (name, email, phone, password, role, status, created_at) 
                  VALUES (:name, :email, :phone, :password, 'admin', 'active', NOW())";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':phone', '+8801234567890'); // Default phone
        $stmt->bindParam(':password', $hashed_password);
        
        return $stmt->execute();
    } catch (Exception $e) {
        return false;
    }
}

function finalizeInstallation() {
    // Create required directories
    $directories = ['uploads', 'logs'];
    foreach ($directories as $dir) {
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
    }
    
    // Create .htaccess for security
    $htaccess = "RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.php [QSA,L]

# Security headers
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set X-XSS-Protection \"1; mode=block\"
Header always set Referrer-Policy \"strict-origin-when-cross-origin\"

# Protect sensitive files
<Files \"config/database.php\">
    Order allow,deny
    Deny from all
</Files>

<Files \"*.log\">
    Order allow,deny
    Deny from all
</Files>";
    
    file_put_contents('.htaccess', $htaccess);
    
    return true;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Disaster Response Hub - Installation</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 min-h-screen">
    <div class="flex items-center justify-center min-h-screen p-4">
        <div class="bg-white rounded-xl shadow-2xl max-w-md w-full p-8">
            <div class="text-center mb-8">
                <i class="fas fa-shield-alt text-4xl text-red-600 mb-4"></i>
                <h1 class="text-2xl font-bold text-gray-800">Disaster Response Hub</h1>
                <p class="text-gray-600">Installation Wizard</p>
            </div>

            <!-- Progress Bar -->
            <div class="mb-8">
                <div class="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Step <?php echo $step; ?> of 4</span>
                    <span><?php echo round(($step / 4) * 100); ?>%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="bg-red-600 h-2 rounded-full" style="width: <?php echo ($step / 4) * 100; ?>%"></div>
                </div>
            </div>

            <?php if ($error): ?>
                <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    <i class="fas fa-exclamation-circle mr-2"></i><?php echo $error; ?>
                </div>
            <?php endif; ?>

            <?php if ($success): ?>
                <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
                    <i class="fas fa-check-circle mr-2"></i><?php echo $success; ?>
                </div>
            <?php endif; ?>

            <?php if ($step === 1): ?>
                <!-- Step 1: Database Configuration -->
                <form method="POST" class="space-y-4">
                    <h2 class="text-lg font-semibold text-gray-800 mb-4">Database Configuration</h2>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Database Host</label>
                        <input type="text" name="db_host" value="localhost" required class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Database Name</label>
                        <input type="text" name="db_name" value="disaster_response_hub" required class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Database Username</label>
                        <input type="text" name="db_username" value="root" required class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Database Password</label>
                        <input type="password" name="db_password" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500">
                    </div>
                    
                    <button type="submit" class="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition-colors">
                        Test Connection & Continue
                    </button>
                </form>

            <?php elseif ($step === 2): ?>
                <!-- Step 2: Admin Account Setup -->
                <form method="POST" class="space-y-4">
                    <h2 class="text-lg font-semibold text-gray-800 mb-4">Admin Account Setup</h2>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Admin Name</label>
                        <input type="text" name="admin_name" required class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Admin Email</label>
                        <input type="email" name="admin_email" required class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Admin Password</label>
                        <input type="password" name="admin_password" required minlength="6" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500">
                        <p class="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
                    </div>
                    
                    <button type="submit" class="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition-colors">
                        Create Admin Account
                    </button>
                </form>

            <?php elseif ($step === 3): ?>
                <!-- Step 3: Final Setup -->
                <div class="text-center">
                    <h2 class="text-lg font-semibold text-gray-800 mb-4">Final Setup</h2>
                    <p class="text-gray-600 mb-6">Creating required directories and security files...</p>
                    
                    <form method="POST">
                        <button type="submit" class="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition-colors">
                            Complete Installation
                        </button>
                    </form>
                </div>

            <?php elseif ($step === 4): ?>
                <!-- Step 4: Installation Complete -->
                <div class="text-center">
                    <div class="text-green-600 text-6xl mb-4">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h2 class="text-lg font-semibold text-gray-800 mb-4">Installation Complete!</h2>
                    <p class="text-gray-600 mb-6">Disaster Response Hub has been successfully installed on your system.</p>
                    
                    <div class="bg-gray-50 p-4 rounded-lg mb-6 text-left">
                        <h3 class="font-semibold text-gray-800 mb-2">Next Steps:</h3>
                        <ul class="text-sm text-gray-600 space-y-1">
                            <li>• Delete this installation file (install.php)</li>
                            <li>• Configure your email settings in config/database.php</li>
                            <li>• Set up SSL certificate for production</li>
                            <li>• Review security settings</li>
                        </ul>
                    </div>
                    
                    <a href="index.html" class="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition-colors inline-block">
                        Go to Application
                    </a>
                </div>
            <?php endif; ?>

            <div class="mt-8 text-center">
                <p class="text-xs text-gray-500">
                    Disaster Response Hub v1.0.0<br>
                    Built for disaster-prone communities
                </p>
            </div>
        </div>
    </div>
</body>
</html>
