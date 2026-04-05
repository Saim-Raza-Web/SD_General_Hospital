<?php
require_once 'db_connect.php';

$result = $conn->query('DESCRIBE patients');
echo "Patient table fields:\n";
while($row = $result->fetch_assoc()) {
    echo "- " . $row['Field'] . "\n";
}

$conn->close();
?>
