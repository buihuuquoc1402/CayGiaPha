<?php
require_once '../db_connect.php'; 
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *'); 

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Chỉ chấp nhận POST.']);
    exit();
}

// Đọc và giải mã dữ liệu JSON từ request body
$json_data = file_get_contents('php://input');
$data = json_decode($json_data, true);

// 1. Kiểm tra ID Gia Đình
if (!isset($data['IDGiaDinh']) || empty($data['IDGiaDinh'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Thiếu ID Gia Đình để cập nhật.']);
    exit();
}

// 2. Thu thập và chuẩn hóa dữ liệu
$idGiaDinh = (int)$data['IDGiaDinh'];
$ten = trim($data['Ten'] ?? '');
$noiSinh = trim($data['NoiSinh'] ?? '');
$tenNhanh = trim($data['TenNhanh'] ?? '');

try {
    // Kiểm tra kết nối
    if ($conn->connect_error) {
        throw new Exception("Lỗi kết nối CSDL: " . $conn->connect_error);
    }
    
    $conn->set_charset("utf8mb4"); 
    
    // Câu lệnh SQL UPDATE
    $sql = "UPDATE giadinh SET 
                Ten = ?, 
                NoiSinh = ?, 
                TenNhanh = ? 
            WHERE IDGiaDinh = ?";
            
    $stmt = $conn->prepare($sql);
    
    $stmt->bind_param("sssi", $ten, $noiSinh, $tenNhanh, $idGiaDinh);

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            echo json_encode(['success' => true, 'message' => "Cập nhật thành công Gia Đình ID: " . $idGiaDinh]);
        } else {
            // Trường hợp dữ liệu không thay đổi
            echo json_encode(['success' => true, 'message' => "Không có thay đổi nào được thực hiện. (ID: $idGiaDinh)"]);
        }
    } else {
        // Thêm log lỗi để dễ dàng debug hơn
        error_log("SQL EXECUTION ERROR: " . $stmt->error);
        throw new Exception("Lỗi thực thi lệnh UPDATE: " . $stmt->error);
    }

    $stmt->close();
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi xử lý server: ' . $e->getMessage()]);
} 
?>