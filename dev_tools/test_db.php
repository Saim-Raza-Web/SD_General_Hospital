<?php
// Test database connection from admin directory
echo "Current directory: " . __DIR__ . "\n";
echo "Parent directory: " . dirname(__DIR__) . "\n";

// Test different paths
$paths_to_test = [
    '../core/db_connect.php',
    '../../core/db_connect.php',
    'core/db_connect.php'
];

foreach ($paths_to_test as $path) {
    echo "Testing path: $path - ";
    if (file_exists($path)) {
        echo "EXISTS\n";
    } else {
        echo "NOT FOUND\n";
    }
}
?>
