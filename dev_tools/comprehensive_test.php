<?php
// Comprehensive test script for all systems
require_once 'db_connect.php';

header('Content-Type: application/json');

$test_results = [
    'database_connection' => false,
    'tables' => [],
    'sample_data' => [],
    'api_endpoints' => [],
    'errors' => []
];

try {
    // Test database connection
    if ($conn && $conn->ping()) {
        $test_results['database_connection'] = true;
        
        // Test all tables
        $tables_to_test = [
            'users' => 'Admin authentication',
            'departments' => 'Department management',
            'doctors' => 'Doctor management',
            'patients' => 'Patient management',
            'appointments' => 'Appointment scheduling',
            'billing' => 'Billing system',
            'inventory' => 'Inventory management',
            'contact_messages' => 'Contact us messages'
        ];
        
        foreach ($tables_to_test as $table => $description) {
            $result = $conn->query("SELECT COUNT(*) as count FROM `$table`");
            if ($result) {
                $count = $result->fetch_assoc()['count'];
                $test_results['tables'][$table] = [
                    'exists' => true,
                    'description' => $description,
                    'record_count' => $count
                ];
                $test_results['sample_data'][$table] = $count;
            } else {
                $test_results['tables'][$table] = [
                    'exists' => false,
                    'description' => $description,
                    'error' => $conn->error
                ];
                $test_results['errors'][] = "Table $table: " . $conn->error;
            }
        }
        
        // Test API endpoints
        $api_endpoints = [
            'api/departments.php' => 'Departments API',
            'manage_billing.php' => 'Billing API',
            'manage_inventory.php' => 'Inventory API',
            'manage_contact.php' => 'Contact API',
            'manage_patient.php' => 'Patient API',
            'manage_doctor.php' => 'Doctor API',
            'manage_appointment.php' => 'Appointment API',
            'get_all_patients.php' => 'Get All Patients API',
            'get_patient_history.php' => 'Patient History API'
        ];
        
        foreach ($api_endpoints as $endpoint => $description) {
            $file_path = __DIR__ . '/' . $endpoint;
            if (file_exists($file_path)) {
                $test_results['api_endpoints'][$endpoint] = [
                    'exists' => true,
                    'description' => $description,
                    'size' => filesize($file_path) . ' bytes'
                ];
            } else {
                $test_results['api_endpoints'][$endpoint] = [
                    'exists' => false,
                    'description' => $description
                ];
                $test_results['errors'][] = "API endpoint missing: $endpoint";
            }
        }
        
        // Test sample data retrieval
        $sample_queries = [
            'departments' => "SELECT id, name FROM departments LIMIT 3",
            'doctors' => "SELECT id, name, specialty FROM doctors LIMIT 3",
            'patients' => "SELECT id, name, gender FROM patients LIMIT 3",
            'billing' => "SELECT id, description, amount FROM billing LIMIT 3",
            'inventory' => "SELECT id, item_name, quantity FROM inventory LIMIT 3",
            'contact_messages' => "SELECT id, name, subject FROM contact_messages LIMIT 3"
        ];
        
        foreach ($sample_queries as $table => $query) {
            $result = $conn->query($query);
            if ($result) {
                $test_results['sample_data'][$table . '_sample'] = [];
                while ($row = $result->fetch_assoc()) {
                    $test_results['sample_data'][$table . '_sample'][] = $row;
                }
            }
        }
        
    } else {
        $test_results['errors'][] = 'Database connection failed';
    }
    
} catch (Exception $e) {
    $test_results['errors'][] = 'Exception: ' . $e->getMessage();
}

if ($conn) {
    $conn->close();
}

echo json_encode($test_results, JSON_PRETTY_PRINT);
?>
