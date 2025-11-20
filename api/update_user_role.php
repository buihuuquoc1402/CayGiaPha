<?php
// api/update_user_role.php

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once '../db_connect.php'; 

$response = ["success" => false, "message" => "Lỗi không xác định."];
$data = json_decode(file_get_contents("php://input"), true);

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || empty($data) || !isset($data['id'], $data['role'])) {
    $response["message"] = "Yêu cầu hoặc dữ liệu không hợp lệ.";
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

$userId = filter_var($data['id'], FILTER_VALIDATE_INT);
$newRole = trim($data['role']); 

// 🎯 ĐIỂM CHỈNH SỬA: Danh sách các vai trò hợp lệ
$validRoles = ['Admin', 'Thành viên', 'user']; // Thêm các vai trò bạn muốn cho phép

if (!$userId || $userId <= 0 || !in_array($newRole, $validRoles, true)) {
    // ⚠️ Sửa lại thông báo lỗi
    $response["message"] = "ID người dùng không hợp lệ hoặc vai trò cập nhật không được phép.";
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    // Tên bảng và cột (nguoi_dung và VaiTro) được giữ nguyên
    $sql = "UPDATE nguoi_dung SET VaiTro = ? WHERE IDNguoiDung = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("si", $newRole, $userId);

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            $response["success"] = true;
            $response["message"] = "Cập nhật vai trò cho người dùng ID {$userId} thành công thành '{$newRole}'.";
        } else {
            // Trường hợp ID đúng nhưng không có sự thay đổi (vai trò đã là vai trò mới) hoặc không tìm thấy ID
            $response["message"] = "Không tìm thấy người dùng với ID {$userId} hoặc vai trò đã là '{$newRole}'.";
        }
    } else {
        $response["message"] = "Lỗi thực thi truy vấn: " . $conn->error;
    }

    $stmt->close();

} catch (\Throwable $th) {
    error_log("Lỗi hệ thống khi cập nhật vai trò: " . $th->getMessage());
    $response["message"] = "Lỗi hệ thống: " . $th->getMessage();
} finally {
    if (isset($conn) && $conn instanceof mysqli && $conn->ping()) {
        $conn->close();
    }
}

echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>