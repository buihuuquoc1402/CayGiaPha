<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once '../db_connect.php'; 

function exit_with_error($message, $conn = null) {
    if ($conn) $conn->close();
    echo json_encode(["success" => false, "message" => $message, "data" => []]);
    exit;
}

$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);
if ($conn->connect_error) {
    exit_with_error("Kết nối CSDL thất bại: " . $conn->connect_error);
}

// 1. Chuẩn bị câu lệnh SQL
$stmt = $conn->prepare("SELECT IDNguoiDung, TenNguoiDung, Email, VaiTro, NgayTao FROM nguoi_dung WHERE TrangThai = ? ORDER BY NgayTao ASC");
if (!$stmt) {
    exit_with_error("Lỗi chuẩn bị truy vấn: " . $conn->error, $conn);
}

// 2. Gán tham số
$pendingStatus = 'Chờ Duyệt';
$stmt->bind_param("s", $pendingStatus);

// 3. Thực thi và lấy kết quả
$stmt->execute();
$result = $stmt->get_result();

$users = [];
while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

// 4. Trả về kết quả thành công
echo json_encode($users); // Trả về mảng dữ liệu trực tiếp

$stmt->close();
$conn->close();
?>