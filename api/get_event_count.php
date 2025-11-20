<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");

require_once '../db_connect.php'; 

$conn->set_charset("utf8mb4");

// 1. Sử dụng COUNT() để lấy số lượng sự kiện chờ duyệt
$sql = "SELECT COUNT(IDSukien) AS pending_count 
        FROM sukien 
        WHERE TrangThai = 'Chờ Duyệt'";

$result = $conn->query($sql);
$count = 0;

if ($result && $row = $result->fetch_assoc()) {
    $count = (int) $row['pending_count'];
}

$conn->close();

// 2. Trả về số lượng dưới dạng JSON
echo json_encode(['count' => $count]);
?>