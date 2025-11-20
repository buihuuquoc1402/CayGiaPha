<?php
require_once '../db_connect.php'; 
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 

// 1. Kiểm tra đầu vào 
$idToLookup = $_GET['id'] ?? null;

if (!filter_var($idToLookup, FILTER_VALIDATE_INT, array('options' => array('min_range' => 1)))) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'ID Cá Nhân không hợp lệ hoặc là bắt buộc.']);
    exit();
}

// Ép kiểu ID sang số nguyên
$id = (int)$idToLookup;

// 2. Kiểm tra kết nối
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi kết nối CSDL: ' . $conn->connect_error]);
    exit();
}

// 3. Thực hiện truy vấn 
try {
    // Lấy toàn bộ thông tin thành viên theo ID
    $sql = "SELECT 
        IDCaNhan, IDGiaDinh, Ten, GioiTinh, NgaySinh, NgayMat, NoiSinh, URLAnh, TheHe, Email, SoDienThoai, NgayTao, NgayCapNhat
        FROM thongtincanhan
        WHERE IDCaNhan = ?
        LIMIT 1"; 

    $stmt = $conn->prepare($sql);

    // Kiểm tra lỗi prepare
    if ($stmt === false) {
        throw new Exception("Lỗi chuẩn bị truy vấn SQL: " . $conn->error);
    }
    
    // Gán tham số: "i" cho integer (IDCaNhan)
    $stmt->bind_param("i", $id);
    $stmt->execute();
    
    $result = $stmt->get_result();

    if ($result === false) {
        throw new Exception("Lỗi thực thi truy vấn: " . $stmt->error);
    }

    $member = $result->fetch_assoc();

    if ($member) {
        // Xử lý các giá trị NULL từ DB thành null trong JSON 
        $cleanedMember = array_map(function($value) {
            return $value === null ? null : $value;
        }, $member);
        
        // Trả về JSON thành công
        echo json_encode(['success' => true, 'data' => $cleanedMember]);
    } else {
        // Không tìm thấy thành viên
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => "Không tìm thấy thành viên có ID: " . $id]);
    }

    $stmt->close();

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi xử lý server: ' . $e->getMessage()]);
} finally {
    if (isset($conn) && $conn) {
        // $conn->close(); 
    }
}
?>