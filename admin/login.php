<?php
session_start(); // Start the session to store login state

require_once '../core/db_connect.php'; // Database connection from core directory

header('Content-Type: application/json'); // Set content type to JSON for responses

// Initialize response. Role and name are added for doctor login.
$response = ['success' => false, 'message' => '', 'email' => null, 'role' => null, 'name' => null, 'redirect' => null];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $role = $input['role'] ?? 'admin'; // Default to 'admin' if role is not specified
    $email = $input['email'] ?? null;
    $password = $input['password'] ?? null;

    if (empty($email) || empty($password)) {
        $response['message'] = 'Email and password are required.';
    } else {
        try {
            if ($role === 'doctor') {
                // Doctor Login Logic
                $stmt = $conn->prepare("SELECT id, email, password_hash, name FROM doctors WHERE email = ?");
                if ($stmt === false)
                    throw new Exception("Prepare failed (doctors): " . $conn->error);

                $stmt->bind_param("s", $email);
                $stmt->execute();
                $result = $stmt->get_result();

                if ($result->num_rows === 1) {
                    $doctor = $result->fetch_assoc();
                    // IMPORTANT: Ensure your doctors table uses hashed passwords and a password_hash column
                    if (password_verify($password, $doctor['password_hash'])) {
                        $_SESSION['isLoggedIn'] = true;
                        $_SESSION['loggedInEmail'] = $doctor['email'];
                        $_SESSION['userId'] = $doctor['id']; // Assuming 'id' is the doctor's ID column
                        $_SESSION['loggedInDoctorName'] = $doctor['name']; // Assuming 'name' is the doctor's name column
                        $_SESSION['role'] = 'doctor';

                        $response['success'] = true;
                        $response['message'] = 'Doctor login successful!';
                        $response['email'] = $doctor['email'];
                        $response['name'] = $doctor['name'];
                        $response['role'] = 'doctor';
                        $response['redirect'] = 'doctor_portal.html';
                    } else {
                        $response['message'] = 'Invalid doctor email or password.';
                    }
                } else {
                    $response['message'] = 'Invalid doctor email or password.';
                }
                $stmt->close();

            } else { // Admin Login Logic (or default if role is not 'doctor')
                $stmt = $conn->prepare("SELECT id, email, password_hash, full_name, role FROM users WHERE email = ?");
                if ($stmt === false)
                    throw new Exception("Prepare failed (users): " . $conn->error);

                $stmt->bind_param("s", $email);
                $stmt->execute();
                $result = $stmt->get_result();

                if ($result->num_rows === 1) {
                    $user = $result->fetch_assoc();
                    if (password_verify($password, $user['password_hash'])) {
                        $_SESSION['isLoggedIn'] = true;
                        $_SESSION['loggedInEmail'] = $user['email'];
                        $_SESSION['userId'] = $user['id'];
                        $_SESSION['fullName'] = $user['full_name'];
                        $_SESSION['role'] = $user['role'] ?? 'admin'; // Use role from DB or default to admin

                        $response['success'] = true;
                        $response['message'] = 'Admin login successful!';
                        $response['email'] = $user['email'];
                        $response['role'] = $_SESSION['role']; // Send back the determined role
                        $response['name'] = $user['full_name'];
                        $response['redirect'] = 'index.html';
                    } else {
                        $response['message'] = 'Invalid admin email or password.';
                    }
                } else {
                    $response['message'] = 'Invalid admin email or password.';
                }
                $stmt->close();
            }
        } catch (Exception $e) {
            error_log("Login Error: " . $e->getMessage()); // Log the actual error
            $response['message'] = 'An internal error occurred. Please try again later.'; // User-friendly message
        }
    }
} else {
    $response['message'] = 'Invalid request method.';
}

$conn->close();
echo json_encode($response);
?>