<?php
// Complete System Analysis
header('Content-Type: text/plain');

echo "🏥 SD GENERAL HOSPITAL - COMPLETE SYSTEM ANALYSIS\n";
echo str_repeat("=", 60) . "\n\n";

// 1. Check all HTML pages
echo "📄 PAGES ANALYSIS:\n";
$pages_dir = 'pages/';
$pages = scandir($pages_dir);
foreach ($pages as $page) {
    if (pathinfo($page, PATHINFO_EXTENSION) === 'html') {
        $content = file_get_contents($pages_dir . $page);
        echo "📄 $page:\n";
        
        // Check CSS paths
        preg_match_all('/href="([^"]+)\.css"/', $content, $css_matches);
        foreach ($css_matches[1] as $css) {
            $css_file = '../assets/css/' . basename($css) . '.css';
            $exists = file_exists($css_file) ? '✅' : '❌';
            echo "   CSS: $css_file $exists\n";
        }
        
        // Check JS paths
        preg_match_all('/src="([^"]+)\.js"/', $content, $js_matches);
        foreach ($js_matches[1] as $js) {
            $js_file = '../assets/js/' . basename($js) . '.js';
            $exists = file_exists($js_file) ? '✅' : '❌';
            echo "   JS: $js_file $exists\n";
        }
        
        // Check PHP API paths
        preg_match_all('/fetch\("([^"]+)\.php"/', $content, $php_matches);
        foreach ($php_matches[1] as $php) {
            $php_file = '../api/' . basename($php) . '.php';
            if (!file_exists($php_file)) {
                $php_file = '../admin/' . basename($php) . '.php';
            }
            $exists = file_exists($php_file) ? '✅' : '❌';
            echo "   API: $php_file $exists\n";
        }
        
        echo "\n";
    }
}

echo "\n" . str_repeat("-", 60) . "\n\n";

// 2. Check API files
echo "🔌 API FILES ANALYSIS:\n";
$api_dir = 'api/';
$apis = scandir($api_dir);
foreach ($apis as $api) {
    if (pathinfo($api, PATHINFO_EXTENSION) === 'php') {
        $content = file_get_contents($api_dir . $api);
        echo "🔌 $api:\n";
        
        // Check database connection
        if (strpos($content, 'require_once') !== false) {
            preg_match('/require_once ["\']([^"\']+)["\']/', $content, $matches);
            if (isset($matches[1])) {
                $db_file = '../core/' . basename($matches[1]);
                $exists = file_exists($db_file) ? '✅' : '❌';
                echo "   DB: $db_file $exists\n";
            }
        }
        
        echo "\n";
    }
}

echo "\n" . str_repeat("-", 60) . "\n\n";

// 3. Check database connection
echo "🗄️ DATABASE ANALYSIS:\n";
$db_files = ['db_connect.php', 'db_connection.php', 'db_unified.php'];
foreach ($db_files as $db_file) {
    $full_path = 'core/' . $db_file;
    if (file_exists($full_path)) {
        echo "🗄️ $db_file: ✅ EXISTS\n";
        
        $content = file_get_contents($full_path);
        if (strpos($content, 'sd_general_hospital') !== false) {
            echo "   Database: sd_general_hospital ✅\n";
        } else {
            echo "   Database: NOT CONFIGURED ❌\n";
        }
    } else {
        echo "🗄️ $db_file: ❌ MISSING\n";
    }
}

echo "\n" . str_repeat("-", 60) . "\n\n";

// 4. Check CSS and JS files
echo "🎨 ASSETS ANALYSIS:\n";
$css_dir = 'assets/css/';
$css_files = scandir($css_dir);
echo "📁 CSS Files (" . count(array_filter($css_files, function($f) { return pathinfo($f, PATHINFO_EXTENSION) === 'css'; })) . "):\n";
foreach ($css_files as $css) {
    if (pathinfo($css, PATHINFO_EXTENSION) === 'css') {
        echo "   ✅ $css\n";
    }
}

$js_dir = 'assets/js/';
$js_files = scandir($js_dir);
echo "📁 JS Files (" . count(array_filter($js_files, function($f) { return pathinfo($f, PATHINFO_EXTENSION) === 'js'; })) . "):\n";
foreach ($js_files as $js) {
    if (pathinfo($js, PATHINFO_EXTENSION) === 'js') {
        echo "   ✅ $js\n";
    }
}

echo "\n" . str_repeat("-", 60) . "\n\n";

// 5. Test database connection
echo "🧪 DATABASE CONNECTION TEST:\n";
try {
    require_once 'core/db_connect.php';
    if (isset($conn) && $conn->ping()) {
        echo "✅ Database Connection: SUCCESS\n";
        echo "   Host: localhost\n";
        echo "   Database: sd_general_hospital\n";
        
        // Check tables
        $tables = ['users', 'patients', 'doctors', 'appointments', 'departments', 'billing', 'inventory', 'contact_messages'];
        foreach ($tables as $table) {
            $result = $conn->query("SHOW TABLES LIKE '$table'");
            $exists = $result && $result->num_rows > 0 ? '✅' : '❌';
            echo "   Table $table: $exists\n";
        }
    } else {
        echo "❌ Database Connection: FAILED\n";
    }
} catch (Exception $e) {
    echo "❌ Database Connection Error: " . $e->getMessage() . "\n";
}

echo "\n" . str_repeat("=", 60) . "\n";
echo "🎯 ANALYSIS COMPLETE!\n";
echo "📊 Check above for any ❌ issues\n";
echo "🚀 System should be fully functional if all items show ✅\n";
?>
