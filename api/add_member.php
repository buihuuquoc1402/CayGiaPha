<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../db_connect.php'; 

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi kết nối CSDL: ' . $conn->connect_error]);
    exit();
}

// Nhận dữ liệu POST từ Body
$data = json_decode(file_get_contents("php://input"), true);

foreach ($data as $key => $value) {
    if ($value === '' || $value === '0') {
        $data[$key] = null; // Chuyển chuỗi rỗng thành NULL
    }
}

// Kiểm tra xem dữ liệu có hợp lệ không
if (empty($data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Lỗi: Không nhận được dữ liệu hợp lệ.']);
    $conn->close();
    exit();
}

// Vệ sinh dữ liệu và ánh xạ
$id_gia_dinh = $data['IDGiaDinh'] ?? null; 
$ten = $data['Ten'] ?? null;
$gioi_tinh = $data['GioiTinh'] ?? null;
$the_he = $data['TheHe'] ?? null;
$noi_sinh = $data['NoiSinh'] ?? null;
$ngay_sinh = $data['NgaySinh'] ?? null; 
$ngay_mat = $data['NgayMat'] ?? null;
$email = $data['Email'] ?? null;
$sdt = $data['SoDienThoai'] ?? null;
$url_anh = $data['URLAnh'] ?? null;

// Xử lý giá trị rỗng cho IDGiaDinh
if (empty($id_gia_dinh)) {
    $id_gia_dinh = NULL; 
}


// KIỂM TRA CÁC TRƯỜNG BẮT BUỘC 
if (!$ten || !$gioi_tinh) {
    http_response_code(400);
    $missing_fields = [];
    if (!$ten) $missing_fields[] = 'Họ và Tên';
    if (!$gioi_tinh) $missing_fields[] = 'Giới tính';

    echo json_encode(['success' => false, 'message' => 'Thiếu các trường bắt buộc: ' . implode(', ', $missing_fields)]);
    $conn->close();
    exit();
}

// Chuẩn bị truy vấn INSERT
$sql = "INSERT INTO thongtincanhan (IDGiaDinh, Ten, GioiTinh, TheHe, NoiSinh, NgaySinh, NgayMat, Email, SoDienThoai, URLAnh) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);

if ($stmt === false) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi chuẩn bị truy vấn: ' . $conn->error]);
    $conn->close();
    exit();
}

$stmt->bind_param("isssssssss", 
    $id_gia_dinh, 
    $ten, 
    $gioi_tinh, 
    $the_he, 
    $noi_sinh, 
    $ngay_sinh, 
    $ngay_mat, 
    $email, 
    $sdt, 
    $url_anh
);

// Thực thi truy vấn
if ($stmt->execute()) {
    $new_id = $stmt->insert_id; 
    http_response_code(201); 
    echo json_encode([
        'success' => true, 
        'message' => 'Thêm thành viên mới thành công!', 
        'id_canhan' => $new_id
    ]);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi thực thi truy vấn: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>