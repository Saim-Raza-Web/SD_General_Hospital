<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }
require_once '../core/db_connect.php'; // Assumes db_connect.php is in the same directory

header('Content-Type: application/json');

$response = ['success' => false, 'message' => '', 'doctors' => []];

try {
    $sql = "SELECT id, name, specialty, phone, email FROM doctors ORDER BY name ASC";
    $result = $conn->query($sql);

    if ($result) {
        $doctors = [];
        while ($row = $result->fetch_assoc()) {
            $doctors[] = $row;
        }
        $response['success'] = true;
        $response['doctors'] = $doctors;
    } else {
        throw new Exception("Error fetching doctors: " . $conn->error);
    }
} catch (Exception $e) {
    // Log error $e->getMessage()
    $response['message'] = 'An error occurred while fetching doctors. Details: ' . $e->getMessage();
}

$conn->close();
echo json_encode($response);
?>