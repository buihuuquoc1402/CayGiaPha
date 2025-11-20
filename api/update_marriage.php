<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *'); 
require_once '../db_connect.php'; 

// Chỉ chấp nhận phương thức POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Phương thức không hợp lệ. Chỉ chấp nhận POST.']);
    exit();
}

$json_data = file_get_contents('php://input');
$data = json_decode($json_data, true);

if (isset($data['TrangThai']) && !empty($data['TrangThai'])) {
    $data['TrangThai'] = mb_convert_encoding($data['TrangThai'], 'UTF-8', 'auto');
}

// 1. Kiểm tra ID Kết Hôn bắt buộc
if (!isset($data['IDKetHon']) || empty($data['IDKetHon'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Thiếu ID Kết Hôn để xác định bản ghi cần cập nhật.']);
    exit();
}

// 2. Thu thập và chuẩn bị dữ liệu
$idKetHon = (int)$data['IDKetHon'];

$idChong = (int)($data['IDChong'] ?? 0);
$idVo = (int)($data['IDVo'] ?? 0);

// Ngày Bắt Đầu và Trạng Thái
$ngayBatDau = trim($data['NgayBatDau'] ?? '') ?: null; 
$rawTrangThai = $data['TrangThai'] ?? '';
$trangThai = preg_replace('/^[\pZ\pC]+|[\pZ\pC]+$/u', '', $rawTrangThai);
if (empty($trangThai)) {
    $trangThai = ''; 
}

try {
    if ($conn->connect_error) {
        throw new Exception("Lỗi kết nối CSDL: " . $conn->connect_error);
    }
    
    // Câu lệnh SQL UPDATE
    $sql = "UPDATE honnhan SET 
                IDVoChong1 = ?, 
                IDVoChong2 = ?, 
                NgayBatDau = ?, 
                TrangThai = ? 
            WHERE IDKetHon = ?";
            
    $stmt = $conn->prepare($sql);

    
    $stmt->bind_param("iissi", $idChong, $idVo, $ngayBatDau, $trangThai, $idKetHon);

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            echo json_encode(['success' => true, 'message' => "Cập nhật thành công Quan Hệ Hôn Nhân ID: " . $idKetHon]);
        } else {
            echo json_encode(['success' => true, 'message' => "Không có thay đổi nào được thực hiện. (ID: $idKetHon)"]);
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