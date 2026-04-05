<?php
require_once 'db_connect.php';

header('Content-Type: application/json');

$response = [
    'success' => false,
    'message' => ''
];

try {
    // Check if dob field exists
    $result = $conn->query("DESCRIBE patients");
    $fields = [];
    while ($row = $result->fetch_assoc()) {
        $fields[] = $row['Field'];
    }
    
    if (in_array('dob', $fields) && !in_array('date_of_birth', $fields)) {
        // Rename dob to date_of_birth
        $conn->query("ALTER TABLE patients CHANGE dob date_of_birth DATE");
        
        $response['success'] = true;
        $response['message'] = 'Field dob renamed to date_of_birth successfully';
    } elseif (in_array('date_of_birth', $fields)) {
        $response['success'] = true;
        $response['message'] = 'Field date_of_birth already exists';
    } else {
        $response['message'] = 'Neither dob nor date_of_birth field found';
    }
    
} catch (Exception $e) {
    $response['message'] = 'Error: ' . $e->getMessage();
}

$conn->close();
echo json_encode($response, JSON_PRETTY_PRINT);
?>
