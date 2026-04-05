<?php
// Secure Configuration File

// Environment detection
$isDevelopment = (strpos($_SERVER['HTTP_HOST'], 'localhost') !== false) || 
                (strpos($_SERVER['HTTP_HOST'], '127.0.0.1') !== false);

// Error reporting based on environment
if ($isDevelopment) {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
    ini_set('log_errors', 1);
} else {
    error_reporting(0);
    ini_set('display_errors', 0);
    ini_set('log_errors', 1);
    ini_set('error_log', __DIR__ . '/logs/php_errors.log');
}

// Security headers
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
if (!$isDevelopment) {
    header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
}

// Session security
ini_set('session.cookie_httponly', 1);
ini_set('session.cookie_secure', !$isDevelopment);
ini_set('session.use_strict_mode', 1);

// Database configuration
define('DB_HOST', 'localhost');
define('DB_NAME', 'sd_general_hospital');
define('DB_USER', 'root');
define('DB_PASS', '');

// Application settings
define('APP_NAME', 'SD General Hospital');
define('APP_VERSION', '1.0.0');
define('ADMIN_EMAIL', 'admin@sdgh.com');

// File upload settings
define('MAX_FILE_SIZE', 5 * 1024 * 1024); // 5MB
define('ALLOWED_FILE_TYPES', ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx']);

// Password settings
define('PASSWORD_MIN_LENGTH', 8);
define('PASSWORD_REQUIRE_UPPER', true);
define('PASSWORD_REQUIRE_LOWER', true);
define('PASSWORD_REQUIRE_NUMBER', true);

// Session timeout (in seconds)
define('SESSION_TIMEOUT', 3600); // 1 hour

// Rate limiting
define('MAX_LOGIN_ATTEMPTS', 5);
define('LOGIN_LOCKOUT_TIME', 900); // 15 minutes

// API settings
define('API_RATE_LIMIT', 100); // requests per minute
define('API_TIMEOUT', 30); // seconds

// Logging
define('LOG_FILE', __DIR__ . '/logs/app.log');
define('LOG_LEVEL', $isDevelopment ? 'DEBUG' : 'ERROR');

// Create logs directory if it doesn't exist
if (!is_dir(__DIR__ . '/logs')) {
    mkdir(__DIR__ . '/logs', 0755, true);
}

// Custom error handler
function customErrorHandler($errno, $errstr, $errfile, $errline) {
    global $isDevelopment;
    
    $errorType = match ($errno) {
        E_ERROR => 'Fatal Error',
        E_WARNING => 'Warning',
        E_PARSE => 'Parse Error',
        E_NOTICE => 'Notice',
        E_USER_ERROR => 'User Error',
        E_USER_WARNING => 'User Warning',
        E_USER_NOTICE => 'User Notice',
        default => 'Unknown Error'
    };

    $logMessage = "[$errorType] $errstr in $errfile on line $errline";
    error_log($logMessage);
    
    if (!$isDevelopment && in_array($errno, [E_ERROR, E_PARSE, E_USER_ERROR])) {
        // Show user-friendly error page in production
        include __DIR__ . '/error_pages/500.php';
        exit;
    }
    
    return true;
}

// Set custom error handler
set_error_handler('customErrorHandler');

// Auto-cleanup old sessions
function cleanupOldSessions() {
    $sessionPath = session_save_path();
    if (is_dir($sessionPath)) {
        $files = glob($sessionPath . '/sess_*');
        foreach ($files as $file) {
            if (filemtime($file) < time() - SESSION_TIMEOUT) {
                unlink($file);
            }
        }
    }
}

// Register cleanup function
register_shutdown_function('cleanupOldSessions');
?>
