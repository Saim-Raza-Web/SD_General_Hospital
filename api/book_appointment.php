<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }
header('Content-Type: application/json');
require_once '../core/db_connection.php';

// Check if the request method is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Get and validate input data
$patient_id = filter_input(INPUT_POST, 'patientSelect', FILTER_VALIDATE_INT);
$doctor_id = filter_input(INPUT_POST, 'doctorSelect', FILTER_VALIDATE_INT);
$appointment_date = filter_input(INPUT_POST, 'appointmentDate', FILTER_SANITIZE_STRING);
$appointment_time = filter_input(INPUT_POST, 'appointmentTime', FILTER_SANITIZE_STRING);
$reason = filter_input(INPUT_POST, 'appointmentReason', FILTER_SANITIZE_STRING);

// Validate required fields
if (!$patient_id || !$doctor_id || !$appointment_date || !$appointment_time) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
    exit;
}

try {
    // Check if patient exists
    $stmt = $pdo->prepare("SELECT id FROM patients WHERE id = ?");
    $stmt->execute([$patient_id]);
    if (!$stmt->fetch()) {
        throw new Exception('Patient not found');
    }

    // Check if doctor exists
    $stmt = $pdo->prepare("SELECT id FROM doctors WHERE id = ?");
    $stmt->execute([$doctor_id]);
    if (!$stmt->fetch()) {
        throw new Exception('Doctor not found');
    }

    // Check for conflicting appointments
    $stmt = $pdo->prepare("
        SELECT id FROM appointments 
        WHERE doctor_id = ? 
        AND appointment_date = ? 
        AND appointment_time = ?
        AND status != 'Cancelled'
    ");
    $stmt->execute([$doctor_id, $appointment_date, $appointment_time]);
    if ($stmt->fetch()) {
        throw new Exception('This time slot is already booked. Please choose another time.');
    }

    // Insert the new appointment
    $stmt = $pdo->prepare("
        INSERT INTO appointments 
        (patient_id, doctor_id, appointment_date, appointment_time, reason, status)
        VALUES (?, ?, ?, ?, ?, 'Scheduled')
    ");

    $stmt->execute([
        $patient_id,
        $doctor_id,
        $appointment_date,
        $appointment_time,
        $reason
    ]);

    $appointment_id = $pdo->lastInsertId();

    echo json_encode([
        'success' => true,
        'message' => 'Appointment booked successfully',
        'appointment_id' => $appointment_id
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to book appointment: ' . $e->getMessage()
    ]);
}
