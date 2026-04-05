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
    'data' => null
];

// Handle different request methods
try {
    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            // Fetch billing records
            $query = "SELECT b.*, p.name AS patient_name 
                     FROM billing b
                     LEFT JOIN patients p ON b.patient_id = p.id
                     ORDER BY b.created_at DESC";

            $stmt = $conn->prepare($query);
            $stmt->execute();
            $result = $stmt->get_result();

            $billingRecords = [];
            while ($row = $result->fetch_assoc()) {
                $billingRecords[] = $row;
            }

            $response['success'] = true;
            $response['data'] = $billingRecords;
            break;

        case 'POST':
            // Create new billing record
            $patient_id = $_POST['patient_id'] ?? null;
            $appointment_id = $_POST['appointment_id'] ?? null;
            $description = $_POST['description'] ?? null;
            $amount = $_POST['amount'] ?? null;
            $status = $_POST['status'] ?? 'Pending';
            $due_date = $_POST['due_date'] ?? null;

            // Validation
            if (empty($patient_id) || empty($description) || empty($amount)) {
                $response['message'] = 'Patient ID, description, and amount are required';
                break;
            }

            // Insert billing record
            $query = "INSERT INTO billing (patient_id, appointment_id, description, amount, status, due_date) 
                     VALUES (?, ?, ?, ?, ?, ?)";

            $stmt = $conn->prepare($query);
            $stmt->bind_param("iisdss", $patient_id, $appointment_id, $description, $amount, $status, $due_date);

            if ($stmt->execute()) {
                $response['success'] = true;
                $response['message'] = 'Billing record created successfully';
                $response['data'] = ['id' => $conn->insert_id];
            } else {
                $response['message'] = 'Failed to create billing record';
            }
            $stmt->close();
            break;

        case 'PUT':
            // Update billing record
            parse_str(file_get_contents('php://input'), $put_data);

            $billing_id = $put_data['id'] ?? null;
            $status = $put_data['status'] ?? null;
            $paid_date = $put_data['paid_date'] ?? null;

            if (empty($billing_id)) {
                $response['message'] = 'Billing ID is required';
                break;
            }

            $query = "UPDATE billing SET status = ?, paid_date = ? WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("ssi", $status, $paid_date, $billing_id);

            if ($stmt->execute()) {
                $response['success'] = true;
                $response['message'] = 'Billing record updated successfully';
            } else {
                $response['message'] = 'Failed to update billing record';
            }
            $stmt->close();
            break;

        case 'DELETE':
            // Delete billing record
            $billing_id = $_GET['id'] ?? null;

            if (empty($billing_id)) {
                $response['message'] = 'Billing ID is required';
                break;
            }

            $query = "DELETE FROM billing WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("i", $billing_id);

            if ($stmt->execute()) {
                $response['success'] = true;
                $response['message'] = 'Billing record deleted successfully';
            } else {
                $response['message'] = 'Failed to delete billing record';
            }
            $stmt->close();
            break;

        default:
            $response['message'] = 'Invalid request method';
            break;
    }
} catch (Exception $e) {
    $response['message'] = 'Error: ' . $e->getMessage();
}

$conn->close();
echo json_encode($response);
?>