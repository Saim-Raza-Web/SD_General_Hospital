<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }
header('Content-Type: application/json');
require_once '../core/db_connection.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Get all departments
        try {
            $stmt = $pdo->query('SELECT * FROM departments ORDER BY name');
            $departments = $stmt->fetchAll();
            echo json_encode(['success' => true, 'data' => $departments]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to fetch departments']);
        }
        break;

    case 'POST':
        // Add new department
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Department name is required']);
            exit;
        }

        try {
            $stmt = $pdo->prepare('INSERT INTO departments (name, description) VALUES (?, ?)');
            $stmt->execute([$data['name'], $data['description'] ?? '']);

            $departmentId = $pdo->lastInsertId();
            $stmt = $pdo->prepare('SELECT * FROM departments WHERE id = ?');
            $stmt->execute([$departmentId]);
            $newDepartment = $stmt->fetch();

            echo json_encode(['success' => true, 'data' => $newDepartment]);
        } catch (PDOException $e) {
            if ($e->getCode() == '23000') {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Department with this name already exists']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to add department']);
            }
        }
        break;

    case 'DELETE':
        // Delete department
        $id = $_GET['id'] ?? null;

        if (!$id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Department ID is required']);
            exit;
        }

        try {
            $stmt = $pdo->prepare('DELETE FROM departments WHERE id = ?');
            $stmt->execute([$id]);

            if ($stmt->rowCount() > 0) {
                echo json_encode(['success' => true, 'message' => 'Department deleted successfully']);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Department not found']);
            }
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to delete department']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}
