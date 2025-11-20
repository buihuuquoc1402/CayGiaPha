<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Giả định file này chứa kết nối CSDL và biến $conn
require_once '../db_connect.php'; 

$response = ["success" => false, "message" => "Lỗi không xác định."];

// Lấy dữ liệu JSON từ request body
$data = json_decode(file_get_contents("php://input"), true);

// Kiểm tra phương thức và dữ liệu
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || empty($data)) {
    $response["message"] = "Yêu cầu không hợp lệ.";
    echo json_encode($response);
    exit;
}

// Lấy ID Hôn Nhân (IDKetHon) từ dữ liệu gửi lên
$idKetHon = $data['IDKetHon'] ?? null;

// Kiểm tra ID Hôn Nhân hợp lệ
if (!filter_var($idKetHon, FILTER_VALIDATE_INT, array('options' => array('min_range' => 1)))) {
    $response["message"] = "ID Hôn Nhân không hợp lệ.";
    echo json_encode($response);
    exit;
}

try {
    // Truy vấn SQL để xóa quan hệ hôn nhân
    $deleteSql = "DELETE FROM honnhan WHERE IDKetHon = ?";
    $deleteStmt = $conn->prepare($deleteSql);

    // Bind tham số (i: integer)
    $deleteStmt->bind_param("i", $idKetHon);

    if ($deleteStmt->execute()) {
        // Kiểm tra xem có hàng nào bị xóa không
        if ($deleteStmt->affected_rows > 0) {
            $response["success"] = true;
            $response["message"] = "Quan hệ Hôn Nhân (ID: {$idKetHon}) đã được xóa thành công.";
        } else {
            // Không tìm thấy ID để xóa
            $response["message"] = "Không tìm thấy Quan hệ Hôn Nhân với ID: {$idKetHon}.";
        }
    } else {
        // Lỗi thực thi truy vấn
        $response["message"] = "Lỗi thực thi truy vấn xóa quan hệ: " . $conn->error;
    }

    $deleteStmt->close();

} catch (\Throwable $th) {
    $response["message"] = "Lỗi hệ thống: " . $th->getMessage();
} finally {
    // Đảm bảo kết nối được đóng
    if (isset($conn) && $conn instanceof mysqli && $conn->ping()) {
        $conn->close();
    }
}

echo json_encode($response);
?>