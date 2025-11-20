<?php
session_start();
require_once '../db_connect.php';
header('Content-Type: application/json; charset=utf-8');

// 1. Khởi tạo Kết nối CSDL
$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Lỗi kết nối CSDL: " . $conn->connect_error
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $username = trim($data['username'] ?? '');
    $password = trim($data['password'] ?? '');

    // Kiểm tra dữ liệu đầu vào
    if ($username === '' || $password === '') {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "⚠️ Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu."
        ]);
        $conn->close();
        exit;
    }

    // 2. Thêm TrangThai vào câu truy vấn SQL
    $stmt = $conn->prepare("
        SELECT IDNguoiDung, MatKhau, VaiTro, TenNguoiDung, Email, IDCaNhan, TrangThai 
        FROM nguoi_dung 
        WHERE TenNguoiDung = ?
    ");
    
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();
    $stmt->close();

    if (!$user) {
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "message" => "❌ Tên đăng nhập hoặc mật khẩu không đúng."
        ]);
        $conn->close();
        exit;
    }

    // Kiểm tra mật khẩu mã hóa
    if (password_verify($password, $user['MatKhau'])) {
        
        // 3. LOGIC KIỂM TRA TRẠNG THÁI DUYỆT
        if ($user['TrangThai'] !== 'Đã Duyệt') {
            $message = "Tài khoản của bạn hiện đang ở trạng thái **" . $user['TrangThai'] . "**.";
            
            if ($user['TrangThai'] === 'Chờ Duyệt') {
                $message .= " Vui lòng chờ quản trị viên phê duyệt.";
            } elseif ($user['TrangThai'] === 'Từ Chối') {
                $message .= " Tài khoản của bạn đã bị từ chối. Vui lòng liên hệ quản trị viên.";
            }
            
            http_response_code(403); 
            echo json_encode([
                "success" => false,
                "message" => $message
            ]);
            $conn->close();
            exit;
        }
        
        
        // Cập nhật thông tin session
        $_SESSION['logged_in'] = true;
        $_SESSION['user_id'] = $user['IDNguoiDung'];
        $_SESSION['role'] = $user['VaiTro'];
        $_SESSION['username'] = $user['TenNguoiDung'];

        // cập nhật thời điểm đăng nhập cuối
        $stmt = $conn->prepare("UPDATE nguoi_dung SET DangNhapLanCuoi = NOW() WHERE IDNguoiDung = ?");
        $stmt->bind_param("i", $user['IDNguoiDung']);
        $stmt->execute();
        $stmt->close();

        echo json_encode([
            "success" => true,
            "message" => "🎉 Đăng nhập thành công!",
            "user" => [
                "id" => $user['IDNguoiDung'],
                "username" => $user['TenNguoiDung'],
                "email" => $user['Email'],
                "role" => $user['VaiTro'],
                "id_canhan" => $user['IDCaNhan']
            ]
        ]);
    } else {
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "message" => "❌ Mật khẩu không chính xác."
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Phương thức không hợp lệ."
    ]);
}

$conn->close();
?>