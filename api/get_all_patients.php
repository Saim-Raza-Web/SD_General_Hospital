<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }
require_once '../core/db_connect.php'; // Adjust path as necessary

header('Content-Type: application/json');

$patients = [];

// Assuming your patients table has id, name, email, phone
// Adjust the query if your column names are different
// or if you want to include/exclude certain columns.
$sql = "SELECT id, name, email, phone FROM patients ORDER BY name ASC";

if ($result = $conn->query($sql)) {
    while ($row = $result->fetch_assoc()) {
        // Constructing a general contact_info for display, can be customized
        $row['contact_info'] = trim($row['email'] . ' / ' . $row['phone'], ' / ');
        if (empty($row['contact_info'])) {
            $row['contact_info'] = 'N/A';
        }
        $patients[] = $row;
    }
    $result->free();
} else {
    // Basic error handling, you might want to log this error
    // http_response_code(500); // Optional: set HTTP status code for error
    // echo json_encode(['error' => 'Failed to retrieve patients: ' . $conn->error]);
    // For now, just return an empty array if there's an error or no patients
}

$conn->close();
echo json_encode($patients);
?>