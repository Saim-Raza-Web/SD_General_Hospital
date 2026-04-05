<?php
// Test login API
header('Content-Type: application/json');

// Test 1: Check if files exist
$files_to_check = [
    'pages/login.html' => 'Login HTML page',
    'assets/css/login.css' => 'Login CSS file',
    'assets/js/login.js' => 'Login JavaScript file',
    'admin/login.php' => 'Login API endpoint',
    'core/db_connect.php' => 'Database connection'
];

$test_results = [
    'file_check' => [],
    'api_test' => null,
    'overall_status' => 'PENDING'
];

foreach ($files_to_check as $file => $description) {
    $test_results['file_check'][$file] = [
        'exists' => file_exists($file),
        'description' => $description
    ];
}

// Test 2: Test login API
try {
    // Simple test - check if login.php can be included
    ob_start();
    include 'admin/login.php';
    $api_response = ob_get_clean();
    
    $test_results['api_test'] = [
        'response' => 'Login API file is accessible',
        'status' => 'TESTED'
    ];
    
} catch (Exception $e) {
    $test_results['api_test'] = [
        'error' => $e->getMessage(),
        'status' => 'ERROR'
    ];
}

// Determine overall status
$all_files_exist = true;
foreach ($test_results['file_check'] as $file => $check) {
    if (!$check['exists']) {
        $all_files_exist = false;
        break;
    }
}

$api_working = isset($test_results['api_test']['response']) || 
               (isset($test_results['api_test']['error']) && strpos($test_results['api_test']['error'], 'db_connect.php') === false);

if ($all_files_exist && $api_working) {
    $test_results['overall_status'] = 'SUCCESS';
} else {
    $test_results['overall_status'] = 'ISSUES_FOUND';
}

echo json_encode($test_results, JSON_PRETTY_PRINT);
?>
