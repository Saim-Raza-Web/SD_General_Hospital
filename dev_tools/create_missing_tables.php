<?php
// Script to create missing tables
require_once 'db_connect.php';

header('Content-Type: application/json');

$response = [
    'success' => false,
    'message' => '',
    'created_tables' => [],
    'errors' => []
];

try {
    if (!$conn) {
        throw new Exception('Database connection failed');
    }

    // Create billing table
    $billing_sql = "CREATE TABLE IF NOT EXISTS billing (
        id INT AUTO_INCREMENT PRIMARY KEY,
        patient_id INT NOT NULL,
        appointment_id INT,
        description TEXT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        status ENUM('Pending', 'Paid', 'Overdue', 'Cancelled') DEFAULT 'Pending',
        due_date DATE,
        paid_date DATE,
        payment_method VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
        FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    
    if ($conn->query($billing_sql)) {
        $response['created_tables'][] = 'billing';
    } else {
        $response['errors'][] = 'Failed to create billing table: ' . $conn->error;
    }

    // Create inventory table
    $inventory_sql = "CREATE TABLE IF NOT EXISTS inventory (
        id INT AUTO_INCREMENT PRIMARY KEY,
        item_name VARCHAR(100) NOT NULL,
        category VARCHAR(50) NOT NULL,
        description TEXT,
        quantity INT NOT NULL DEFAULT 0,
        unit_price DECIMAL(10,2),
        supplier VARCHAR(100),
        reorder_level INT DEFAULT 10,
        expiry_date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    
    if ($conn->query($inventory_sql)) {
        $response['created_tables'][] = 'inventory';
    } else {
        $response['errors'][] = 'Failed to create inventory table: ' . $conn->error;
    }

    // Create contact_messages table
    $contact_sql = "CREATE TABLE IF NOT EXISTS contact_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        message TEXT NOT NULL,
        subject VARCHAR(100) DEFAULT 'General Inquiry',
        status ENUM('New', 'Read', 'Responded', 'Closed') DEFAULT 'New',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    
    if ($conn->query($contact_sql)) {
        $response['created_tables'][] = 'contact_messages';
    } else {
        $response['errors'][] = 'Failed to create contact_messages table: ' . $conn->error;
    }

    // Insert sample data if tables are empty
    $sample_billing = "INSERT IGNORE INTO billing (patient_id, description, amount, status) VALUES 
        (1, 'Consultation Fee', 500.00, 'Pending'),
        (2, 'Emergency Room Visit', 1500.00, 'Paid'),
        (3, 'Laboratory Tests', 300.00, 'Pending')";
    
    if ($conn->query($sample_billing)) {
        $response['created_tables'][] = 'sample_billing_data';
    }

    $sample_inventory = "INSERT IGNORE INTO inventory (item_name, category, description, quantity, unit_price, reorder_level) VALUES 
        ('Paracetamol 500mg', 'Medicine', 'Pain relief medication', 500, 5.00, 50),
        ('Bandages', 'Medical Supplies', 'Sterile bandages for wound care', 200, 2.50, 30),
        ('Surgical Gloves', 'Medical Supplies', 'Disposable surgical gloves', 1000, 0.50, 100),
        ('Blood Pressure Monitor', 'Equipment', 'Digital blood pressure monitoring device', 25, 150.00, 5),
        ('Thermometer', 'Equipment', 'Digital thermometer', 50, 25.00, 10)";
    
    if ($conn->query($sample_inventory)) {
        $response['created_tables'][] = 'sample_inventory_data';
    }

    $sample_contact = "INSERT IGNORE INTO contact_messages (name, email, phone, message, subject) VALUES 
        ('John Doe', 'john@example.com', '1234567890', 'I need to schedule an appointment', 'Appointment Request'),
        ('Jane Smith', 'jane@example.com', '0987654321', 'What are your visiting hours?', 'General Inquiry')";
    
    if ($conn->query($sample_contact)) {
        $response['created_tables'][] = 'sample_contact_data';
    }

    // Create indexes
    $indexes = [
        "CREATE INDEX IF NOT EXISTS idx_billing_patient ON billing(patient_id)",
        "CREATE INDEX IF NOT EXISTS idx_billing_status ON billing(status)",
        "CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory(category)",
        "CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status)",
        "CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON contact_messages(created_at)"
    ];

    foreach ($indexes as $index_sql) {
        $conn->query($index_sql);
    }

    $response['success'] = true;
    $response['message'] = 'Missing tables created successfully';

} catch (Exception $e) {
    $response['errors'][] = 'Exception: ' . $e->getMessage();
}

if ($conn) {
    $conn->close();
}

echo json_encode($response, JSON_PRETTY_PRINT);
?>
