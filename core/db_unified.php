<?php
// Unified Database Connection - Use this for all files
// This replaces both db_connect.php and db_connection.php

// Database configuration
define('DB_HOST', 'localhost');
define('DB_NAME', 'sd_general_hospital');
define('DB_USER', 'root');
define('DB_PASS', '');

// Create MySQLi connection (primary for this project)
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Check connection
if ($conn->connect_error) {
    error_log("Database connection failed: " . $conn->connect_error);
    if (defined('API_REQUEST')) {
        die(json_encode([
            'success' => false,
            'message' => 'Database connection failed'
        ]));
    } else {
        die("Database connection failed. Please contact administrator.");
    }
}

// Set charset
$conn->set_charset("utf8mb4");

// Create PDO connection for files that need it
try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4", DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    error_log("PDO connection failed: " . $e->getMessage());
    if (defined('API_REQUEST')) {
        die(json_encode([
            'success' => false,
            'message' => 'Database connection failed'
        ]));
    } else {
        die("Database connection failed. Please contact administrator.");
    }
}

// Export both connections for compatibility
$GLOBALS['conn'] = $conn;
$GLOBALS['pdo'] = $pdo;

// Function to get the appropriate connection type
function getDBConnection($type = 'mysqli') {
    if ($type === 'pdo') {
        return $GLOBALS['pdo'];
    }
    return $GLOBALS['conn'];
}

// Function to close connections
function closeDBConnection() {
    if (isset($GLOBALS['conn'])) {
        $GLOBALS['conn']->close();
    }
    $GLOBALS['pdo'] = null;
}

// Auto-close connections on script end
register_shutdown_function('closeDBConnection');

// For backward compatibility
if (!function_exists('mysqli_connect')) {
    function mysqli_connect($host, $user, $pass, $db) {
        return new mysqli($host, $user, $pass, $db);
    }
}
?>
