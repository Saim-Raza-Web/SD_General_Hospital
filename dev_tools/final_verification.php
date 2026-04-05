<?php
// Final Verification Script - Check all fixes
require_once 'db_connect.php';

header('Content-Type: application/json');

$verification = [
    'critical_fixes' => [],
    'medium_fixes' => [],
    'code_quality_fixes' => [],
    'overall_status' => 'SUCCESS',
    'timestamp' => date('Y-m-d H:i:s')
];

// 1. Check stored procedures
$procedures_check = [
    'sp_create_appointment',
    'sp_update_appointment_status',
    'sp_cancel_appointment'
];

$missing_procedures = [];
foreach ($procedures_check as $proc) {
    $query = "SELECT COUNT(*) as count FROM information_schema.routines 
             WHERE routine_schema = 'sd_general_hospital' 
             AND routine_name = '$proc'";
    
    $stmt = $conn->query($query);
    $count = $stmt->fetch_assoc()['count'];
    
    if ($count == 0) {
        $missing_procedures[] = $proc;
    }
}

$verification['critical_fixes']['stored_procedures'] = [
    'status' => empty($missing_procedures) ? 'FIXED' : 'BROKEN',
    'details' => empty($missing_procedures) ? 'All procedures exist' : 'Missing: ' . implode(', ', $missing_procedures)
];

// 2. Check patient field consistency
$result = $conn->query("DESCRIBE patients");
$fields = [];
while ($row = $result->fetch_assoc()) {
    $fields[] = $row['Field'];
}

$verification['critical_fixes']['patient_field_consistency'] = [
    'status' => in_array('date_of_birth', $fields) ? 'FIXED' : 'BROKEN',
    'details' => in_array('date_of_birth', $fields) ? 'Using date_of_birth field' : 'Field mismatch exists'
];

// 3. Check file case sensitivity
$inventory_exists = file_exists('inventory.html');
$verification['critical_fixes']['file_case_sensitivity'] = [
    'status' => $inventory_exists ? 'FIXED' : 'BROKEN',
    'details' => $inventory_exists ? 'inventory.html exists' : 'inventory.html missing'
];

// 4. Check authentication guard
$set_password_content = file_get_contents('set_doctor_password.php');
$has_auth_guard = strpos($set_password_content, 'session_start') !== false && 
                  strpos($set_password_content, 'isLoggedIn') !== false;

$verification['critical_fixes']['authentication_guard'] = [
    'status' => $has_auth_guard ? 'FIXED' : 'BROKEN',
    'details' => $has_auth_guard ? 'Authentication guard added' : 'No authentication guard'
];

// 5. Check duplicate stats section
$index_content = file_get_contents('index.html');
$stats_count = substr_count($index_content, '<section class="stats">');

$verification['medium_fixes']['duplicate_stats'] = [
    'status' => $stats_count == 1 ? 'FIXED' : 'BROKEN',
    'details' => $stats_count == 1 ? 'Single stats section' : "Found $stats_count stats sections"
];

// 6. Check security files
$security_files = [
    'csrf_protection.php',
    'config_secure.php',
    'db_unified.php',
    'error_pages/500.php'
];

$missing_security_files = [];
foreach ($security_files as $file) {
    if (!file_exists($file)) {
        $missing_security_files[] = $file;
    }
}

$verification['code_quality_fixes']['security_files'] = [
    'status' => empty($missing_security_files) ? 'FIXED' : 'BROKEN',
    'details' => empty($missing_security_files) ? 'All security files created' : 'Missing: ' . implode(', ', $missing_security_files)
];

// 7. Check dev tools moved
$dev_tools_files = [
    'dev_tools/create_hash.php',
    'dev_tools/test_systems.php',
    'dev_tools/check_stored_procedures.php'
];

$missing_dev_files = [];
foreach ($dev_tools_files as $file) {
    if (!file_exists($file)) {
        $missing_dev_files[] = $file;
    }
}

$verification['code_quality_fixes']['dev_tools_secured'] = [
    'status' => empty($missing_dev_files) ? 'FIXED' : 'BROKEN',
    'details' => empty($missing_dev_files) ? 'Dev tools secured' : 'Missing: ' . implode(', ', $missing_dev_files)
];

// 8. Check navigation component
$verification['code_quality_fixes']['shared_navigation'] = [
    'status' => file_exists('includes/navigation.php') ? 'FIXED' : 'BROKEN',
    'details' => file_exists('includes/navigation.php') ? 'Shared navigation created' : 'Navigation component missing'
];

// Calculate overall status
$all_checks = array_merge(
    $verification['critical_fixes'],
    $verification['medium_fixes'],
    $verification['code_quality_fixes']
);

$broken_items = array_filter($all_checks, function($item) {
    return $item['status'] === 'BROKEN';
});

if (!empty($broken_items)) {
    $verification['overall_status'] = 'PARTIAL';
    $verification['broken_items'] = array_keys($broken_items);
}

$conn->close();
echo json_encode($verification, JSON_PRETTY_PRINT);
?>
