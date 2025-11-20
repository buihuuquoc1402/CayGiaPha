<?php
require_once '../db_connect.php'; 
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *'); 

// 1. Kiểm tra phương thức
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Phương thức không hợp lệ. Chỉ chấp nhận POST.']);
    exit();
}

// 2. Lấy và phân tích dữ liệu JSON
$json_data = file_get_contents('php://input');
$data = json_decode($json_data, true);

// 3. Kiểm tra các trường bắt buộc
// Sử dụng danh sách mảng để kiểm tra toàn diện
$required_fields = ['IDCaNhan', 'Ten', 'GioiTinh'];
$missing_fields = [];

foreach ($required_fields as $field) {
    // Kiểm tra xem trường có tồn tại và không rỗng sau khi trim (nếu là chuỗi)
    if (!isset($data[$field]) || (is_string($data[$field]) && trim($data[$field]) === '') || $data[$field] === null) {
        $missing_fields[] = $field;
    }
}

if (!empty($missing_fields)) {
    http_response_code(400);
    echo json_encode([
        'success' => false, 
        'message' => 'Thiếu thông tin bắt buộc: ' . implode(', ', $missing_fields)
    ]);
    exit();
}


// 4. Gán và chuẩn hóa dữ liệu (Xử lý NULL cho các trường không bắt buộc)
$idCaNhan = (int)$data['IDCaNhan'];
$ten = trim($data['Ten']);
$gioiTinh = trim($data['GioiTinh']);

$idGiaDinh = (isset($data['IDGiaDinh']) && trim($data['IDGiaDinh']) !== '') ? $data['IDGiaDinh'] : null;
$theHe = (isset($data['TheHe']) && trim($data['TheHe']) !== '') ? $data['TheHe'] : null;

$noiSinh = (isset($data['NoiSinh']) && trim($data['NoiSinh']) !== '') ? trim($data['NoiSinh']) : null;
$ngaySinh = (isset($data['NgaySinh']) && trim($data['NgaySinh']) !== '') ? trim($data['NgaySinh']) : null;
$ngayMat = (isset($data['NgayMat']) && trim($data['NgayMat']) !== '') ? trim($data['NgayMat']) : null;
$email = (isset($data['Email']) && trim($data['Email']) !== '') ? trim($data['Email']) : null;
$sdt = (isset($data['SoDienThoai']) && trim($data['SoDienThoai']) !== '') ? trim($data['SoDienThoai']) : null;
$urlAnh = (isset($data['URLAnh']) && trim($data['URLAnh']) !== '') ? trim($data['URLAnh']) : null;


// 5. Thực hiện lệnh UPDATE
try {
    if ($conn->connect_error) {
        throw new Exception("Lỗi kết nối CSDL: " . $conn->connect_error);
    }

    $sql = "UPDATE thongtincanhan SET 
                IDGiaDinh = ?, Ten = ?, GioiTinh = ?, TheHe = ?, NoiSinh = ?, 
                NgaySinh = ?, NgayMat = ?, Email = ?, SoDienThoai = ?, URLAnh = ? 
            WHERE IDCaNhan = ?";
            
    $stmt = $conn->prepare($sql);
    
    $stmt->bind_param("ssssssssssi", 
        $idGiaDinh, $ten, $gioiTinh, $theHe, $noiSinh, 
        $ngaySinh, $ngayMat, $email, $sdt, $urlAnh, 
        $idCaNhan
    );

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            echo json_encode(['success' => true, 'message' => "Cập nhật thành công thông tin cá nhân ID: " . $idCaNhan]);
        } else {
            echo json_encode(['success' => true, 'message' => "Không có thay đổi nào được thực hiện. (ID: $idCaNhan)"]);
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