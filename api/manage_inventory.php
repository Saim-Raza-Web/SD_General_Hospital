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
            // Fetch inventory records
            $query = "SELECT * FROM inventory ORDER BY created_at DESC";

            $stmt = $conn->prepare($query);
            $stmt->execute();
            $result = $stmt->get_result();

            $inventoryItems = [];
            while ($row = $result->fetch_assoc()) {
                $inventoryItems[] = $row;
            }

            $response['success'] = true;
            $response['data'] = $inventoryItems;
            break;

        case 'POST':
            // Create new inventory item
            $item_name = $_POST['item_name'] ?? null;
            $category = $_POST['category'] ?? 'General';
            $description = $_POST['description'] ?? null;
            $quantity = $_POST['quantity'] ?? null;
            $unit_price = $_POST['unit_price'] ?? null;
            $supplier = $_POST['supplier'] ?? null;
            $reorder_level = $_POST['reorder_level'] ?? 10;
            $expiry_date = $_POST['expiry_date'] ?? null;

            // Validation
            if (empty($item_name) || empty($quantity)) {
                $response['message'] = 'Item name and quantity are required';
                break;
            }

            // Insert inventory item
            $query = "INSERT INTO inventory (item_name, category, description, quantity, unit_price, supplier, reorder_level, expiry_date) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

            $stmt = $conn->prepare($query);
            $stmt->bind_param("sssidsis", $item_name, $category, $description, $quantity, $unit_price, $supplier, $reorder_level, $expiry_date);

            if ($stmt->execute()) {
                $response['success'] = true;
                $response['message'] = 'Inventory item added successfully';
                $response['data'] = ['id' => $conn->insert_id];
            } else {
                $response['message'] = 'Failed to add inventory item';
            }
            $stmt->close();
            break;

        case 'PUT':
            // Update inventory item
            parse_str(file_get_contents('php://input'), $put_data);

            $item_id = $put_data['id'] ?? null;
            $quantity = $put_data['quantity'] ?? null;
            $unit_price = $put_data['unit_price'] ?? null;

            if (empty($item_id)) {
                $response['message'] = 'Item ID is required';
                break;
            }

            $query = "UPDATE inventory SET quantity = ?, unit_price = ? WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("idi", $quantity, $unit_price, $item_id);

            if ($stmt->execute()) {
                $response['success'] = true;
                $response['message'] = 'Inventory item updated successfully';
            } else {
                $response['message'] = 'Failed to update inventory item';
            }
            $stmt->close();
            break;

        case 'DELETE':
            // Delete inventory item
            $item_id = $_GET['id'] ?? null;

            if (empty($item_id)) {
                $response['message'] = 'Item ID is required';
                break;
            }

            $query = "DELETE FROM inventory WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param("i", $item_id);

            if ($stmt->execute()) {
                $response['success'] = true;
                $response['message'] = 'Inventory item deleted successfully';
            } else {
                $response['message'] = 'Failed to delete inventory item';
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