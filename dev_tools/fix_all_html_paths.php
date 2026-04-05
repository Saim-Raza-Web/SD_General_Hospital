<?php
// Fix all HTML file paths
header('Content-Type: text/plain');

echo "🔧 FIXING ALL HTML FILE PATHS...\n";
echo str_repeat("=", 60) . "\n\n";

$pages_dir = 'pages/';
$pages = scandir($pages_dir);
$fixed_count = 0;

foreach ($pages as $page) {
    if (pathinfo($page, PATHINFO_EXTENSION) === 'html') {
        $file_path = $pages_dir . $page;
        $content = file_get_contents($file_path);
        
        $original_content = $content;
        
        // Fix CSS paths - remove extra directories
        $content = preg_replace(
            '/href="[^"]*\/(assets\/css\/[^"]+\.css)"/',
            'href="../$1"',
            $content
        );
        
        // Fix JS paths - remove extra directories
        $content = preg_replace(
            '/src="[^"]*\/(assets\/js\/[^"]+\.js)"/',
            'src="../$1"',
            $content
        );
        
        // Fix API paths - ensure correct relative paths
        $content = preg_replace(
            '/fetch\("([^"]+)\.php"/',
            'fetch("../api/$1.php")',
            $content
        );
        
        // Fix admin paths
        $content = preg_replace(
            '/href="([^"]+\.php)"/',
            'href="../admin/$1"',
            $content
        );
        
        $content = preg_replace(
            '/window\.location\.href = "([^"]+\.php)"/',
            'window.location.href = "../admin/$1"',
            $content
        );
        
        // Only write if changes were made
        if ($content !== $original_content) {
            file_put_contents($file_path, $content);
            echo "✅ FIXED: $page\n";
            $fixed_count++;
        } else {
            echo "ℹ️  OK: $page (already correct)\n";
        }
    }
}

echo "\n" . str_repeat("-", 60) . "\n";
echo "🎯 TOTAL HTML FILES FIXED: $fixed_count\n";
echo "🚀 All HTML file paths should now be correct!\n";
?>
