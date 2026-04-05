<?php
// Fix all API database connection paths
header('Content-Type: text/plain');

echo "🔧 FIXING ALL API DATABASE PATHS...\n";
echo str_repeat("=", 60) . "\n\n";

$api_dir = 'api/';
$apis = scandir($api_dir);
$fixed_count = 0;

foreach ($apis as $api) {
    if (pathinfo($api, PATHINFO_EXTENSION) === 'php') {
        $file_path = $api_dir . $api;
        $content = file_get_contents($file_path);
        
        // Fix database connection paths
        $original_content = $content;
        
        // Replace various database connection patterns
        $content = preg_replace(
            '/require_once ["\']db_connect\.php["\']/',
            "require_once '../core/db_connect.php'",
            $content
        );
        
        $content = preg_replace(
            '/require_once ["\']db_connection\.php["\']/',
            "require_once '../core/db_connection.php'",
            $content
        );
        
        $content = preg_replace(
            '/require_once ["\']db_unified\.php["\']/',
            "require_once '../core/db_unified.php'",
            $content
        );
        
        // Only write if changes were made
        if ($content !== $original_content) {
            file_put_contents($file_path, $content);
            echo "✅ FIXED: $api\n";
            $fixed_count++;
        } else {
            echo "ℹ️  OK: $api (already correct)\n";
        }
    }
}

echo "\n" . str_repeat("-", 60) . "\n";
echo "🎯 TOTAL FILES FIXED: $fixed_count\n";
echo "🚀 All API database paths should now be correct!\n";
?>
