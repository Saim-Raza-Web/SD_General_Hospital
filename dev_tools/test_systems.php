<?php
// Test script to verify database connectivity and data
require_once 'db_connect.php';

header('Content-Type: application/json');

$test_results = [
    'database_connection' => false,
    'billing_table' => false,
    'inventory_table' => false,
    'contact_table' => false,
    'sample_billing_data' => 0,
    'sample_inventory_data' => 0,
    'sample_contact_data' => 0,
    'errors' => []
];

try {
    // Test database connection
    if ($conn && $conn->ping()) {
        $test_results['database_connection'] = true;
        
        // Test billing table
        $billing_result = $conn->query("SELECT COUNT(*) as count FROM billing");
        if ($billing_result) {
            $test_results['billing_table'] = true;
            $test_results['sample_billing_data'] = $billing_result->fetch_assoc()['count'];
        } else {
            $test_results['errors'][] = 'Billing table query failed: ' . $conn->error;
        }
        
        // Test inventory table
        $inventory_result = $conn->query("SELECT COUNT(*) as count FROM inventory");
        if ($inventory_result) {
            $test_results['inventory_table'] = true;
            $test_results['sample_inventory_data'] = $inventory_result->fetch_assoc()['count'];
        } else {
            $test_results['errors'][] = 'Inventory table query failed: ' . $conn->error;
        }
        
        // Test contact messages table
        $contact_result = $conn->query("SELECT COUNT(*) as count FROM contact_messages");
        if ($contact_result) {
            $test_results['contact_table'] = true;
            $test_results['sample_contact_data'] = $contact_result->fetch_assoc()['count'];
        } else {
            $test_results['errors'][] = 'Contact messages table query failed: ' . $conn->error;
        }
        
        // Test sample data retrieval
        $billing_sample = $conn->query("SELECT * FROM billing LIMIT 3");
        $inventory_sample = $conn->query("SELECT * FROM inventory LIMIT 3");
        $contact_sample = $conn->query("SELECT * FROM contact_messages LIMIT 3");
        
        $test_results['billing_sample'] = [];
        while ($row = $billing_sample->fetch_assoc()) {
            $test_results['billing_sample'][] = $row;
        }
        
        $test_results['inventory_sample'] = [];
        while ($row = $inventory_sample->fetch_assoc()) {
            $test_results['inventory_sample'][] = $row;
        }
        
        $test_results['contact_sample'] = [];
        while ($row = $contact_sample->fetch_assoc()) {
            $test_results['contact_sample'][] = $row;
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

echo json_encode($test_results);
?>
