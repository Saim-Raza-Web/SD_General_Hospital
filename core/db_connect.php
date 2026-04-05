<?php
$servername = "localhost"; // Or your DB server IP/host
$username = "root";        // Your MySQL username (default for XAMPP/WAMP)
$password = "";            // Your MySQL password (default for XAMPP/WAMP is often empty)
$dbname = "sd_general_hospital"; // Choose a name for your database

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    // Log the connection error
    error_log("Database Connection Error: " . $conn->connect_error);
    // Do not die, but set $conn to false for error handling
    $conn = false;
}

// Optional: Set character set to utf8mb4 for better Unicode support
if (!$conn->set_charset("utf8mb4")) {
    // printf("Error loading character set utf8mb4: %s\n", $conn->error);
    // For a real app, handle this more gracefully or log it
}

// echo "Connected successfully"; // You can uncomment this for initial testing
?>