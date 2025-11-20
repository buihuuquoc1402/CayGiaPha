<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once '../db_connect.php'; 

// Hàm tiện ích trả lỗi
function exit_with_error($message, $conn = null, $stmt = null) {
    if ($stmt) $stmt->close();
    if ($conn) $conn->close();
    http_response_code(400);
    echo json_encode(["success" => false, "message" => $message]);
    exit;
}

// Kiểm tra đăng nhập
if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    exit_with_error("Bạn chưa đăng nhập. Vui lòng đăng nhập để đổi mật khẩu.");
}

$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);
if ($conn->connect_error) {
    exit_with_error("Kết nối CSDL thất bại: " . $conn->connect_error, $conn);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    exit_with_error("Phương thức không hợp lệ.", $conn);
}

// Nhận JSON
$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data) {
    exit_with_error("Dữ liệu không hợp lệ (không phải JSON).", $conn);
}

$currentPassword = $data['currentPassword'] ?? '';
$newPassword     = $data['newPassword'] ?? '';
$userId          = $_SESSION['user_id'];

// Kiểm tra rỗng
if (empty($currentPassword) || empty($newPassword)) {
    exit_with_error("Vui lòng nhập đầy đủ thông tin mật khẩu.", $conn);
}

// Kiểm tra độ mạnh mật khẩu (optional nhưng tốt)
if (strlen($newPassword) < 8) {
    exit_with_error("Mật khẩu mới phải có ít nhất 8 ký tự.", $conn);
}

// Lấy mật khẩu hiện tại
$stmt = $conn->prepare("SELECT MatKhau FROM nguoi_dung WHERE IDNguoiDung = ?");
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();
$stmt->close();

if (!$user) {
    exit_with_error("Người dùng không tồn tại.", $conn);
}

// Xác thực mật khẩu hiện tại
if (!password_verify($currentPassword, $user['MatKhau'])) {
    exit_with_error("Mật khẩu hiện tại không đúng.", $conn);
}

// Mã hóa mật khẩu mới
$hashedNewPassword = password_hash($newPassword, PASSWORD_DEFAULT);

// Cập nhật mật khẩu
$stmt = $conn->prepare("UPDATE nguoi_dung SET MatKhau = ? WHERE IDNguoiDung = ?");
$stmt->bind_param("si", $hashedNewPassword, $userId);

if (!$stmt->execute()) {
    exit_with_error("Lỗi khi cập nhật mật khẩu: " . $stmt->error, $conn, $stmt);
}

$stmt->close();

// Huỷ session để đăng nhập lại
session_unset();
session_destroy();

// Trả phản hồi thành công
echo json_encode([
    "success" => true,
    "message" => "Mật khẩu đã được thay đổi thành công."
]);

$conn->close();
?>
