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
            // Fetch contact messages
            $query = "SELECT * FROM contact_messages ORDER BY created_at DESC";

            $stmt = $conn->prepare($query);
            $stmt->execute();
            $result = $stmt->get_result();

            $messages = [];
            while ($row = $result->fetch_assoc()) {
                $messages[] = $row;
            }

            $response['success'] = true;
            $response['data'] = $messages;
            break;

        case 'POST':
            // Create new contact message
            $name = $_POST['name'] ?? null;
            $email = $_POST['email'] ?? null;
            $phone = $_POST['phone'] ?? null;
            $message = $_POST['message'] ?? null;
            $subject = $_POST['subject'] ?? 'General Inquiry';

            // Validation
            if (empty($name) || empty($email) || empty($message)) {
                $response['message'] = 'Name, email, and message are required';
                break;
            }

            // Validate email
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $response['message'] = 'Invalid email address';
                break;
            }

            // Insert contact message
            $query = "INSERT INTO contact_messages (name, email, phone, message, subject) 
                     VALUES (?, ?, ?, ?, ?)";

            $stmt = $conn->prepare($query);
            $stmt->bind_param("sssss", $name, $email, $phone, $message, $subject);

            if ($stmt->execute()) {
                $response['success'] = true;
                $response['message'] = 'Message sent successfully!';
                $response['data'] = ['id' => $conn->insert_id];
            } else {
                $response['message'] = 'Failed to send message';
            }
            $stmt->close();
            break;

        case 'DELETE':
            // Delete contact message
            $message_id = $_GET['id'] ?? null;

            if (empty($message_id)) {
                $response['message'] = 'Message ID is required';
                break;
            }

            $query = "DELETE FROM contact_messages WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("i", $message_id);

            if ($stmt->execute()) {
                $response['success'] = true;
                $response['message'] = 'Message deleted successfully';
            } else {
                $response['message'] = 'Failed to delete message';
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