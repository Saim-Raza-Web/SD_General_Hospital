<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once '../core/db_connect.php';

if (!$conn) {
    die(json_encode(['success' => false, 'message' => 'Database connection failed']));
}

// Fetch doctors
$sql = "SELECT id, name, specialty, phone, email FROM doctors";
$result = $conn->query($sql);

if ($result) {
    $doctors = [];
    while ($row = $result->fetch_assoc()) {
        $doctors[] = $row;
    }

    echo json_encode([
        'success' => true,
        'doctors' => $doctors
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Error fetching doctors: ' . $conn->error
    ]);
}

$conn->close();
?>