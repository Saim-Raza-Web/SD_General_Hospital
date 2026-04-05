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
            // Fetch doctors
            $query = "SELECT id, name, specialty FROM doctors";

            // Optional filtering
            $conditions = [];
            $params = [];

            if (isset($_GET['specialty'])) {
                $conditions[] = "specialty = ?";
                $params[] = $_GET['specialty'];
            }

            // Apply conditions
            if (!empty($conditions)) {
                $query .= " WHERE " . implode(" AND ", $conditions);
            }

            // Order results
            $query .= " ORDER BY name";

            // Prepare and execute statement
            $stmt = $conn->prepare($query);

            if (!empty($params)) {
                $stmt->bind_param($types, ...$params);
            }

            $stmt->execute();
            $result = $stmt->get_result();

            $doctors = [];
            while ($row = $result->fetch_assoc()) {
                $doctors[] = $row;
            }

            $response['success'] = true;
            $response['message'] = 'Doctors retrieved successfully';
            $response['data'] = $doctors;
            $response['doctors'] = $doctors;
            break;

        case 'POST':
            // Validate required fields
            $required_fields = ['name', 'specialty', 'phone'];
            $data = json_decode(file_get_contents('php://input'), true);

            foreach ($required_fields as $field) {
                if (empty($data[$field])) {
                    $response['message'] = "Missing required field: $field";
                    echo json_encode($response);
                    exit;
                }
            }

            // Validate email if provided
            if (!empty($data['email']) && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
                $response['message'] = 'Invalid email format';
                echo json_encode($response);
                exit;
            }

            // Check if this is an update (doctor ID provided) or a new doctor
            if (isset($data['id']) && !empty($data['id'])) {
                // Update existing doctor
                $stmt = $conn->prepare("UPDATE doctors SET 
                    name = ?, 
                    specialty = ?, 
                    phone = ?, 
                    email = ? 
                    WHERE id = ?");

                $stmt->bind_param(
                    "ssssi",
                    $data['name'],
                    $data['specialty'],
                    $data['phone'],
                    $data['email'],
                    $data['id']
                );

                $action = "updated";
            } else {
                // Insert new doctor
                $defaultPassword = str_replace(' ', '', $data['name']) . "123";
                $hashedPassword = password_hash($defaultPassword, PASSWORD_DEFAULT);

                $stmt = $conn->prepare("INSERT INTO doctors 
                    (name, specialty, phone, email, password_hash) 
                    VALUES (?, ?, ?, ?, ?)");

                $stmt->bind_param(
                    "sssss",
                    $data['name'],
                    $data['specialty'],
                    $data['phone'],
                    $data['email'],
                    $hashedPassword
                );

                $action = "added";
            }

            // Execute the statement
            if ($stmt->execute()) {
                $response['success'] = true;
                $response['doctor_id'] = isset($data['id']) ? $data['id'] : $conn->insert_id;
                $response['message'] = "Doctor successfully $action.";
            } else {
                $response['message'] = "Error " . $action . " doctor: " . $stmt->error;
            }
            break;

        default:
            $response['message'] = 'Invalid request method';
            break;
    }
} catch (Exception $e) {
    $response['message'] = "Server error: " . $e->getMessage();
} finally {
    // Close statement and connection if they exist
    if (isset($stmt))
        $stmt->close();
    $conn->close();
}

// Return JSON response
echo json_encode($response);
?>