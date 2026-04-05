<?php
// Authentication check - only logged-in users can access
session_start();
if (!isset($_SESSION['isLoggedIn']) || $_SESSION['isLoggedIn'] !== true) {
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'message' => 'Access denied. Please login first.']);
    exit;
}

// Only admin users can change passwords
if (!isset($_SESSION['loggedInRole']) || $_SESSION['loggedInRole'] !== 'admin') {
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'message' => 'Access denied. Admin privileges required.']);
    exit;
}

require_once '../core/db_connect.php'; // Your database connection file

$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = $_POST['email'] ?? null;
    $plainPassword = $_POST['password'] ?? null;

    if (!empty($email) && !empty($plainPassword)) {
        // Hash the password
        $hashedPassword = password_hash($plainPassword, PASSWORD_DEFAULT);

        try {
            $stmt = $conn->prepare("UPDATE doctors SET password_hash = ? WHERE email = ?");
            if ($stmt === false) {
                throw new Exception("Prepare failed: " . $conn->error);
            }

            $stmt->bind_param("ss", $hashedPassword, $email);

            if ($stmt->execute()) {
                if ($stmt->affected_rows > 0) {
                    $message = "Password for " . htmlspecialchars($email) . " updated successfully.";
                } else {
                    $message = "No doctor found with email " . htmlspecialchars($email) . ", or password is the same.";
                }
            } else {
                throw new Exception("Execute failed: " . $stmt->error);
            }
            $stmt->close();
        } catch (Exception $e) {
            $message = "Error: " . $e->getMessage();
        }
    } else {
        $message = "Please provide both email and password.";
    }
    $conn->close();
}
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Set Doctor Password</title>
    <style>
        body {
            font-family: sans-serif;
            margin: 20px;
            background-color: #f4f4f4;
            color: #333;
        }

        .container {
            background-color: #fff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
            max-width: 500px;
            margin: auto;
        }

        h2 {
            text-align: center;
            color: #333;
        }

        form div {
            margin-bottom: 15px;
        }

        label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
        }

        input[type="email"],
        input[type="password"],
        input[type="text"] {
            width: calc(100% - 22px);
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 4px;
            box-sizing: border-box;
        }

        button {
            background-color: #007bff;
            color: white;
            padding: 10px 15px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 16px;
            display: block;
            width: 100%;
        }

        button:hover {
            background-color: #0056b3;
        }

        .message {
            padding: 10px;
            margin-top: 20px;
            border-radius: 4px;
            text-align: center;
        }

        .message.success {
            background-color: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }

        .message.error {
            background-color: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
    </style>
</head>

<body>
    <div class="container">
        <h2>Set/Update Doctor Password</h2>

        <?php if (!empty($message)): ?>
            <div
                class="message <?php echo (strpos($message, 'Error') !== false || strpos($message, 'No doctor') !== false || strpos($message, 'Please provide') !== false) ? 'error' : 'success'; ?>">
                <?php echo htmlspecialchars($message); ?>
            </div>
        <?php endif; ?>

        <form method="POST" action="set_doctor_password.php">
            <div>
                <label for="email">Doctor's Email:</label>
                <input type="email" id="email" name="email" required>
            </div>
            <div>
                <label for="password">New Password:</label>
                <input type="password" id="password" name="password" required>
            </div>
            <div>
                <button type="submit">Set/Update Password</button>
            </div>
        </form>
    </div>
</body>

</html>