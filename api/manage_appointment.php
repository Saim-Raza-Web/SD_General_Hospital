<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

header('Content-Type: application/json');

require_once '../core/db_connect.php';

if (!$conn) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

function sendJson($success, $message, $data = null) {
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data], JSON_UNESCAPED_UNICODE);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents('php://input'), true);

try {
    switch ($method) {

        case 'GET':
            // Fetch appointments with optional filters
            $query = "SELECT 
                a.id AS appointment_id,
                a.patient_id,
                p.name AS patient_name,
                p.phone AS patient_phone,
                a.doctor_id,
                d.name AS doctor_name,
                d.specialty AS doctor_speciality,
                d.phone AS doctor_phone,
                a.appointment_date,
                a.appointment_time,
                a.reason,
                a.status,
                a.created_at,
                a.updated_at
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            JOIN doctors d ON a.doctor_id = d.id";

            $conditions = [];
            $params = [];
            $types = '';

            $filters = ['patient_id' => 'i', 'doctor_id' => 'i', 'status' => 's', 'appointment_date' => 's'];
            foreach ($filters as $field => $type) {
                if (!empty($_GET[$field])) {
                    $conditions[] = "a.$field = ?";
                    $params[] = $_GET[$field];
                    $types .= $type;
                }
            }

            if (!empty($conditions)) {
                $query .= " WHERE " . implode(' AND ', $conditions);
            }
            $query .= " ORDER BY a.appointment_date DESC, a.appointment_time DESC";

            $stmt = $conn->prepare($query);
            if (!empty($params)) {
                $stmt->bind_param($types, ...$params);
            }
            $stmt->execute();
            $result = $stmt->get_result();

            $appointments = [];
            while ($row = $result->fetch_assoc()) {
                $appointments[] = $row;
            }
            sendJson(true, 'Appointments retrieved', $appointments);
            break;

        case 'POST':
            // Create new appointment
            if (empty($data['patient_id']) || empty($data['doctor_id']) || 
                empty($data['appointment_date']) || empty($data['appointment_time'])) {
                sendJson(false, 'Missing required fields: patient_id, doctor_id, appointment_date, appointment_time');
            }

            $patient_id = intval($data['patient_id']);
            $doctor_id = intval($data['doctor_id']);
            $appointment_date = $conn->real_escape_string($data['appointment_date']);
            $appointment_time = $conn->real_escape_string($data['appointment_time']);
            $reason = isset($data['reason']) ? $conn->real_escape_string($data['reason']) : '';

            // Check for conflicts
            $check = $conn->prepare("SELECT id FROM appointments WHERE doctor_id=? AND appointment_date=? AND appointment_time=? AND status != 'Cancelled'");
            $check->bind_param("iss", $doctor_id, $appointment_date, $appointment_time);
            $check->execute();
            if ($check->get_result()->num_rows > 0) {
                sendJson(false, 'This time slot is already booked. Please choose another time.');
            }

            $stmt = $conn->prepare("INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (?, ?, ?, ?, ?, 'Scheduled')");
            $stmt->bind_param("iisss", $patient_id, $doctor_id, $appointment_date, $appointment_time, $reason);

            if ($stmt->execute()) {
                $new_id = $conn->insert_id;
                sendJson(true, 'Appointment created successfully', ['appointment_id' => $new_id]);
            } else {
                sendJson(false, 'Failed to create appointment: ' . $stmt->error);
            }
            break;

        case 'PUT':
            // Update appointment status
            if (empty($data['appointment_id']) || empty($data['status'])) {
                sendJson(false, 'Missing appointment_id or status');
            }

            $valid_statuses = ['Scheduled', 'Completed', 'Cancelled', 'No-Show'];
            if (!in_array($data['status'], $valid_statuses)) {
                sendJson(false, 'Invalid status. Must be: ' . implode(', ', $valid_statuses));
            }

            $appointment_id = intval($data['appointment_id']);
            $status = $data['status'];
            $notes = isset($data['notes']) ? $conn->real_escape_string($data['notes']) : null;

            if ($notes) {
                $stmt = $conn->prepare("UPDATE appointments SET status=?, notes=? WHERE id=?");
                $stmt->bind_param("ssi", $status, $notes, $appointment_id);
            } else {
                $stmt = $conn->prepare("UPDATE appointments SET status=? WHERE id=?");
                $stmt->bind_param("si", $status, $appointment_id);
            }

            if ($stmt->execute()) {
                if ($stmt->affected_rows > 0) {
                    sendJson(true, 'Appointment status updated to ' . $status);
                } else {
                    sendJson(false, 'Appointment not found or status already set');
                }
            } else {
                sendJson(false, 'Failed to update: ' . $stmt->error);
            }
            break;

        case 'DELETE':
            // Cancel / Delete appointment
            $appt_id = isset($data['appointment_id']) ? intval($data['appointment_id']) : 0;
            if (!$appt_id) {
                sendJson(false, 'Missing appointment_id');
            }

            // Soft cancel first, hard delete as fallback
            $stmt = $conn->prepare("UPDATE appointments SET status='Cancelled' WHERE id=?");
            $stmt->bind_param("i", $appt_id);
            $stmt->execute();

            if ($stmt->affected_rows > 0) {
                sendJson(true, 'Appointment cancelled successfully');
            } else {
                sendJson(false, 'Appointment not found');
            }
            break;

        default:
            sendJson(false, 'Invalid request method');
    }

} catch (Exception $e) {
    sendJson(false, 'Server error: ' . $e->getMessage());
} finally {
    if (isset($stmt)) $stmt->close();
    $conn->close();
}
?>
