<?php
// Script to update file paths in HTML files
$pages_dir = 'pages/';
$pages = scandir($pages_dir);

foreach ($pages as $page) {
    if (pathinfo($page, PATHINFO_EXTENSION) === 'html') {
        $file_path = $pages_dir . $page;
        $content = file_get_contents($file_path);
        
        // Update CSS paths
        $content = preg_replace(
            '/href="([^"]+)\.css"/',
            'href="../assets/css/$1.css"',
            $content
        );
        
        // Update JS paths
        $content = preg_replace(
            '/src="([^"]+)\.js"/',
            'src="../assets/js/$1.js"',
            $content
        );
        
        // Update image paths
        $content = preg_replace(
            '/url\("([^"]+)\.(jpg|jpeg|png|webp)"\)/',
            'url("../assets/images/$1.$2")',
            $content
        );
        
        // Update PHP API paths
        $content = preg_replace(
            '/fetch\("([^"]+)\.php"/',
            'fetch("../api/$1.php"',
            $content
        );
        
        // Update core file paths
        $content = preg_replace(
            '/require_once "([^"]+)\.php"/',
            'require_once "../core/$1.php"',
            $content
        );
        
        file_put_contents($file_path, $content);
        echo "Updated: $page\n";
    }
}

echo "Path updates completed!";
?>
