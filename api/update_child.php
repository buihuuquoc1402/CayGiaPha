<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *'); 
require_once '../db_connect.php'; 

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Phương thức không hợp lệ.']);
    exit();
}

$json_data = file_get_contents('php://input');
$data = json_decode($json_data, true);

// 1. Kiểm tra ID Quan Hệ bắt buộc
if (!isset($data['IDQuanHe']) || empty($data['IDQuanHe'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Thiếu ID Quan Hệ để xác định bản ghi cần cập nhật.']);
    exit();
}

$idQuanHe = (int)$data['IDQuanHe'];

// 2. Thu thập và chuẩn bị dữ liệu (Cho phép NULL)
$idCha = ($data['IDCha'] !== null) ? (string)$data['IDCha'] : null;
$idMe = ($data['IDMe'] !== null) ? (string)$data['IDMe'] : null;
$idCon = ($data['IDCon'] !== null) ? (string)$data['IDCon'] : null;

// Loại Quan Hệ có thể là NULL
$loaiQuanHe = trim($data['LoaiQuanHe'] ?? '') ?: null; 

try {
    if ($conn->connect_error) {
        throw new Exception("Lỗi kết nối CSDL: " . $conn->connect_error);
    }
    
    $sql = "UPDATE quanheconcai SET 
                IDCha = ?, 
                IDMe = ?, 
                IDCon = ?, 
                LoaiQuanHe = ? 
            WHERE IDQuanHe = ?";
            
    $stmt = $conn->prepare($sql);
    

    $stmt->bind_param("ssssi", $idCha, $idMe, $idCon, $loaiQuanHe, $idQuanHe);

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            echo json_encode(['success' => true, 'message' => "Cập nhật thành công Quan Hệ ID: " . $idQuanHe]);
        } else {
            echo json_encode(['success' => true, 'message' => "Không có thay đổi nào được thực hiện. (ID: $idQuanHe)"]);
        }
    } else {
        throw new Exception("Lỗi thực thi lệnh UPDATE: " . $stmt->error);
    }

    $stmt->close();

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi xử lý server: ' . $e->getMessage()]);
} 
?>