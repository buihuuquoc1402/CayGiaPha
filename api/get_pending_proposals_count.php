<?php
header('Content-Type: application/json; charset=utf-8');
require_once '../db_connect.php';

$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);
if ($conn->connect_error) {
    echo json_encode(["count" => 0, "error" => "Lỗi kết nối CSDL"]);
    exit;
}

$stmt = $conn->prepare("SELECT COUNT(IDDeXuat) AS count FROM de_xuat_sua_doi WHERE TrangThai = 'Chờ Duyệt'");
$stmt->execute();
$result = $stmt->get_result();
$data = $result->fetch_assoc();

echo json_encode(["count" => $data['count'] ?? 0]);

$stmt->close();
$conn->close();
?>