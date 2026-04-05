<?php
// Test script to check patient fetching
require_once 'db_connect.php';

header('Content-Type: application/json');

try {
    $sql = "SELECT id, name, date_of_birth, gender, phone, email, address FROM patients ORDER BY name ASC";
    $result = $conn->query($sql);
    
    if ($result) {
        $patients = [];
        while ($row = $result->fetch_assoc()) {
            $patients[] = $row;
        }
        
        echo json_encode([
            'success' => true,
            'message' => 'Patients fetched successfully',
            'count' => count($patients),
            'patients' => $patients
        ]);
    } else {
        throw new Exception("Error: " . $conn->error);
    }
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}

$conn->close();
?>
