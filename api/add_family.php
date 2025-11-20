<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once '../db_connect.php'; 

$response = ["success" => false, "message" => "Lỗi không xác định."];

$data = json_decode(file_get_contents("php://input"), true);

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || empty($data)) {
    $response["message"] = "Yêu cầu không hợp lệ.";
    echo json_encode($response);
    exit;
}

// Lấy dữ liệu
$ten = trim($data['Ten'] ?? '');
$noiSinh = trim($data['NoiSinh'] ?? '');
$tenNhanh = trim($data['TenNhanh'] ?? null);

// Xử lý TenNhanh rỗng thành NULL
if (empty($tenNhanh)) {
    $tenNhanh = null;
}

// Kiểm tra dữ liệu bắt buộc 
if (empty($ten) || empty($noiSinh)) {
    $response["message"] = "Tên Gia Đình và Nơi Khởi Thủy là bắt buộc.";
    echo json_encode($response);
    exit;
}

try {
    // Chèn Gia Đình/Chi Nhánh Mới
    $insertSql = "INSERT INTO giadinh (Ten, NoiSinh, TenNhanh) VALUES (?, ?, ?)";
    $insertStmt = $conn->prepare($insertSql);

    // Kiểm tra lỗi chuẩn bị truy vấn
    if ($insertStmt === false) {
        $response["message"] = "Lỗi chuẩn bị truy vấn: " . $conn->error;
        echo json_encode($response);
        if (isset($conn) && $conn) {
            $conn->close();
        }
        exit;
    }
    
    $insertStmt->bind_param("sss", $ten, $noiSinh, $tenNhanh);

    if ($insertStmt->execute()) {
        $newId = $conn->insert_id; 
        $response["success"] = true;
        $response["message"] = "Gia đình mới đã được thêm thành công.";
        $response["newId"] = $newId;
    } else {
        if ($conn->errno === 1062) { 
            $response["message"] = "Gia đình này có thể đã tồn tại.";
        } else {
            $response["message"] = "Lỗi thực thi truy vấn thêm Gia Đình: " . $conn->error;
        }
    }

    $insertStmt->close();

} catch (\Throwable $th) {
    $response["message"] = "Lỗi hệ thống: " . $th->getMessage();
} finally {
    if (isset($conn) && $conn) {
        $conn->close();
    }
}

echo json_encode($response);
?>