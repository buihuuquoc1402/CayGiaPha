<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once '../db_connect.php'; 

// Hàm tiện ích để đóng kết nối và xuất lỗi JSON
function exit_with_error($message, $conn = null) {
    if ($conn) $conn->close();
    echo json_encode(["success" => false, "message" => $message, "count" => 0]);
    exit;
}

$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);
if ($conn->connect_error) {
    exit_with_error("Kết nối CSDL thất bại: " . $conn->connect_error);
}

// 1. Chuẩn bị câu lệnh SQL
$stmt = $conn->prepare("SELECT COUNT(IDNguoiDung) AS count FROM nguoi_dung WHERE TrangThai = ?");
if (!$stmt) {
    exit_with_error("Lỗi chuẩn bị truy vấn: " . $conn->error, $conn);
}

// 2. Gán tham số
$pendingStatus = 'Chờ Duyệt';
$stmt->bind_param("s", $pendingStatus);

// 3. Thực thi và lấy kết quả
$stmt->execute();
$result = $stmt->get_result();
$row = $result->fetch_assoc();
$count = $row['count'] ?? 0;

// 4. Trả về kết quả thành công
echo json_encode(["success" => true, "count" => $count]);

$stmt->close();
$conn->close();
?>