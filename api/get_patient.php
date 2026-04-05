<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }
require_once '../core/db_connect.php'; // Assumes db_connect.php is in the same directory

header('Content-Type: application/json');

$response = ['success' => false, 'message' => '', 'patients' => []];

try {
    // Selecting all relevant fields, including 'id' which might be useful for future operations
    $sql = "SELECT id, name, date_of_birth, gender, phone, email, address FROM patients ORDER BY name ASC";
    $result = $conn->query($sql);

    if ($result) {
        $patients = [];
        while ($row = $result->fetch_assoc()) {
            // Optionally format date of birth if needed, e.g., date('m/d/Y', strtotime($row['date_of_birth']))
            // For now, sending it as is from the database (YYYY-MM-DD)
            $patients[] = $row;
        }
        $response['success'] = true;
        $response['patients'] = $patients;
    } else {
        throw new Exception("Error fetching patients: " . $conn->error);
    }
} catch (Exception $e) {
    // Log error $e->getMessage()
    $response['message'] = 'An error occurred while fetching patients. Details: ' . $e->getMessage();
}

$conn->close();
echo json_encode($response);
?>