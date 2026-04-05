<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }
header('Content-Type: application/json');

// Assuming db_connection.php sets up $conn for database connection
// If you don't have a central db_connection.php, you'll need to add your DB connection logic here.
// Example: 
// $servername = "localhost";
// $username = "root"; // Default XAMPP username
// $password = ""; // Default XAMPP password
// $dbname = "sd_general_hospital"; 
// $conn = new mysqli($servername, $username, $password, $dbname);
// 
// if ($conn->connect_error) {
//     echo json_encode(["error" => "Connection failed: " . $conn->connect_error]);
//     exit();
// }

// For demonstration, let's assume db_connection.php is in the same directory or included via autoloader
// If it's in a different relative path, adjust the require_once line accordingly.
// If you handle DB connection directly in each file, replace this with your connection code.
require_once '../core/db_connect.php'; // Make sure this path is correct or replace with your connection logic

if (!isset($_GET['patient_id'])) {
    echo json_encode(["error" => "Patient ID not provided."]);
    exit();
}

$patient_id = intval($_GET['patient_id']);

if ($patient_id <= 0) {
    echo json_encode(["error" => "Invalid Patient ID."]);
    exit();
}

$history = [];

// Prepare SQL statement to prevent SQL injection
$sql = "SELECT a.id, a.appointment_date, a.appointment_time, a.reason, a.status, d.name AS doctor_name 
        FROM appointments a 
        JOIN doctors d ON a.doctor_id = d.id 
        WHERE a.patient_id = ? 
        ORDER BY a.appointment_date DESC, a.appointment_time DESC";

$stmt = $conn->prepare($sql);

if ($stmt === false) {
    echo json_encode(["error" => "Failed to prepare statement: " . $conn->error]);
    exit();
}

$stmt->bind_param("i", $patient_id);

if ($stmt->execute()) {
    $result = $stmt->get_result();
    if ($result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $history[] = $row;
        }
        echo json_encode($history);
    } else {
        echo json_encode([]); // Send empty array if no history found
    }
} else {
    echo json_encode(["error" => "Failed to execute statement: " . $stmt->error]);
}

$stmt->close();
$conn->close();

?>