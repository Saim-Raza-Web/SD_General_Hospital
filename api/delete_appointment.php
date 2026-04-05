<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }
header('Content-Type: application/json');
$response = ['success' => false, 'message' => 'An unknown error occurred.'];

require_once '../core/db_connect.php';

if (!$conn) {
    $response['message'] = 'Database connection failed';
    echo json_encode($response);
    exit();
}

// Get the posted data
$data = json_decode(file_get_contents('php://input'), true);

if (isset($data['appointment_id'])) {
    $appointment_id = $conn->real_escape_string($data['appointment_id']);

    // SQL to delete a record
    $sql = "DELETE FROM appointments WHERE id = ?";

    $stmt = $conn->prepare($sql);
    if ($stmt) {
        $stmt->bind_param("i", $appointment_id);
        if ($stmt->execute()) {
            if ($stmt->affected_rows > 0) {
                $response['success'] = true;
                $response['message'] = "Appointment deleted successfully.";
            } else {
                $response['message'] = "No appointment found with that ID or already deleted.";
            }
        } else {
            $response['message'] = "Execute failed: " . $stmt->error;
        }
        $stmt->close();
    } else {
        $response['message'] = "Prepare failed: " . $conn->error;
    }
} else {
    $response['message'] = "Appointment ID not provided.";
}

$conn->close();
echo json_encode($response);
?>