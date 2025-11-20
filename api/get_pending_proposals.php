<?php
header('Content-Type: application/json; charset=utf-8');
require_once '../db_connect.php';

$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);
if ($conn->connect_error) {
    echo json_encode([], JSON_UNESCAPED_UNICODE);
    exit;
}

$stmt = $conn->prepare("
    SELECT IDDeXuat, HoTenNguoiDeXuat, NoiDungDeXuat, NgayDeXuat, IDNguoiDung
    FROM de_xuat_sua_doi 
    WHERE TrangThai = 'Chờ Duyệt' 
    ORDER BY NgayDeXuat ASC
");
$stmt->execute();
$result = $stmt->get_result();
$proposals = $result->fetch_all(MYSQLI_ASSOC);

echo json_encode($proposals, JSON_UNESCAPED_UNICODE);

$stmt->close();
$conn->close();
?>