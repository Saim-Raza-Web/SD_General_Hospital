<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }
// Enable error reporting for debugging
// Include database connection
require_once '../core/db_connect.php';

// Set response headers to prevent any HTML output
header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');

// Initialize response array
$response = [
    'success' => false,
    'message' => '',
    'data' => null
];

// Ensure no output before JSON
ob_clean();

// Handle different request methods
try {
    // Additional error handling
    set_error_handler(function ($errno, $errstr, $errfile, $errline) {
        throw new ErrorException($errstr, 0, $errno, $errfile, $errline);
    });
    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            // Fetch patients
            $query = "SELECT id, name, date_of_birth, gender, phone, email, address FROM patients";

            // Optional filtering
            $conditions = [];
            $params = [];

            if (isset($_GET['gender'])) {
                $conditions[] = "gender = ?";
                $params[] = $_GET['gender'];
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

            $patients = [];
            while ($row = $result->fetch_assoc()) {
                $patients[] = $row;
            }

            $response['success'] = true;
            $response['message'] = 'Patients retrieved successfully';
            $response['data'] = $patients;
            break;

        case 'POST':
            // Validate required fields
            $required_fields = ['name', 'gender'];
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

            // Check if this is an update (patient ID provided) or a new patient
            if (isset($data['id']) && !empty($data['id'])) {
                // Update existing patient
                $stmt = $conn->prepare("UPDATE patients SET 
                    name = ?, 
                    date_of_birth = ?, 
                    gender = ?, 
                    phone = ?, 
                    email = ?, 
                    address = ? 
                    WHERE id = ?");

                // Prepare variables to avoid reference issues
                $name = $data['name'];
                $date_of_birth = $data['date_of_birth'];
                $gender = $data['gender'];
                $phone = isset($data['phone']) ? $data['phone'] : '';
                $email = isset($data['email']) ? $data['email'] : '';
                $address = isset($data['address']) ? $data['address'] : '';
                $id = $data['id'];

                $stmt->bind_param(
                    "ssssssi",
                    $name,
                    $date_of_birth,
                    $gender,
                    $phone,
                    $email,
                    $address,
                    $id
                );

                $action = "updated";
            } else {
                // Insert new patient
                $stmt = $conn->prepare("INSERT INTO patients 
                    (name, date_of_birth, gender, phone, email, address) 
                    VALUES (?, ?, ?, ?, ?, ?)");

                // Prepare variables to avoid reference issues
                $name = $data['name'];
                $date_of_birth = $data['date_of_birth'];
                $gender = $data['gender'];
                $phone = isset($data['phone']) ? $data['phone'] : '';
                $email = isset($data['email']) ? $data['email'] : '';
                $address = isset($data['address']) ? $data['address'] : '';

                $stmt->bind_param(
                    "ssssss",
                    $name,
                    $date_of_birth,
                    $gender,
                    $phone,
                    $email,
                    $address
                );

                $action = "added";
            }

            // Execute the statement
            if ($stmt->execute()) {
                $response['success'] = true;
                $response['patient_id'] = isset($data['id']) ? $data['id'] : $conn->insert_id;
                $response['message'] = "Patient successfully $action.";
            } else {
                $response['message'] = "Error " . $action . " patient: " . $stmt->error;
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

// Restore default error handler
restore_error_handler();

// Return JSON response
echo json_encode($response, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
?>