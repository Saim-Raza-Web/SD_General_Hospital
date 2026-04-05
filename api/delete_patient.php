<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }
// Include database connection
require_once '../core/db_connect.php';

// Set response headers
header('Content-Type: application/json');

// Initialize response array
$response = [
    'success' => false,
    'message' => '',
    'debug_info' => '' // Add debug info field
];

// Check if the request is a POST request
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $response['message'] = 'Invalid request method. Use POST.';
    echo json_encode($response);
    exit;
}

// Retrieve POST data
$raw_data = file_get_contents('php://input');
$data = json_decode($raw_data, true);

// Log raw input for debugging
error_log("Raw input: " . $raw_data);

// Validate required fields
if (!isset($data['id']) || empty($data['id'])) {
    $response['message'] = 'Missing patient ID';
    $response['debug_info'] = 'No ID provided in request';
    echo json_encode($response);
    exit;
}

// Validate ID is numeric
if (!is_numeric($data['id'])) {
    $response['message'] = 'Invalid patient ID';
    $response['debug_info'] = 'ID must be a number';
    echo json_encode($response);
    exit;
}

try {
    // Log received data for debugging
    error_log("Received delete request for patient ID: " . $data['id']);

    // First, check if patient exists
    $check_stmt = $conn->prepare("SELECT COUNT(*) FROM patients WHERE id = ?");
    $check_stmt->bind_param("i", $data['id']);
    $check_stmt->execute();
    $check_stmt->bind_result($patient_count);
    $check_stmt->fetch();
    $check_stmt->close();

    // Log patient existence check
    error_log("Patient existence check: Found $patient_count patients with ID " . $data['id']);

    if ($patient_count == 0) {
        $response['message'] = "No patient found with the given ID.";
        $response['debug_info'] = "Zero patients found matching ID";
        echo json_encode($response);
        exit;
    }

    // Prepare delete statement
    $stmt = $conn->prepare("DELETE FROM patients WHERE id = ?");
    if (!$stmt) {
        $response['message'] = "Prepare failed: " . $conn->error;
        $response['debug_info'] = "Prepare statement error: " . $conn->error;
        error_log("Prepare failed: " . $conn->error);
        echo json_encode($response);
        exit;
    }

    $stmt->bind_param("i", $data['id']);

    // Execute the statement
    if ($stmt->execute()) {
        // Check if any rows were actually deleted
        $deleted_rows = $stmt->affected_rows;
        error_log("Deleted rows: " . $deleted_rows);

        if ($deleted_rows > 0) {
            $response['success'] = true;
            $response['message'] = "Patient successfully deleted.";
            $response['debug_info'] = "Deleted $deleted_rows rows";
        } else {
            $response['message'] = "Failed to delete patient.";
            $response['debug_info'] = "No rows affected despite existing patient";
            error_log("Deletion failed for ID: " . $data['id']);
        }
    } else {
        $response['message'] = "Error deleting patient: " . $stmt->error;
        $response['debug_info'] = "Execute failed: " . $stmt->error;
        error_log("Execute failed: " . $stmt->error);
    }

    // Close statement
    $stmt->close();
} catch (Exception $e) {
    $response['message'] = "Server error: " . $e->getMessage();
    $response['debug_info'] = "Catch block error: " . $e->getMessage();
    error_log("Catch block error: " . $e->getMessage());
}

// Close database connection
$conn->close();

// Return JSON response
echo json_encode($response);
?>