<?php
// Check if stored procedures exist
require_once 'db_connect.php';

header('Content-Type: application/json');

$procedures_to_check = [
    'sp_create_appointment',
    'sp_update_appointment_status', 
    'sp_cancel_appointment'
];

$result = [
    'procedures_exist' => false,
    'missing_procedures' => [],
    'existing_procedures' => [],
    'database_connection' => false
];

try {
    if ($conn) {
        $result['database_connection'] = true;
        
        foreach ($procedures_to_check as $procedure) {
            $query = "SELECT COUNT(*) as count FROM information_schema.routines 
                     WHERE routine_schema = 'sd_general_hospital' 
                     AND routine_name = '$procedure'";
            
            $stmt = $conn->query($query);
            $count = $stmt->fetch_assoc()['count'];
            
            if ($count > 0) {
                $result['existing_procedures'][] = $procedure;
            } else {
                $result['missing_procedures'][] = $procedure;
            }
        }
        
        $result['procedures_exist'] = empty($result['missing_procedures']);
    }
} catch (Exception $e) {
    $result['error'] = $e->getMessage();
}

if ($conn) {
    $conn->close();
}

echo json_encode($result, JSON_PRETTY_PRINT);
?>
