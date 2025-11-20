<?php
header('Content-Type: application/json');

define('DB_SERVER', '127.0.0.1');
define('DB_USERNAME', 'root');
define('DB_PASSWORD', '');
define('DB_NAME', 'caygiapha'); 
define('DB_PORT', 3307); 

$response = ['success' => false, 'message' => ''];
$conn = null; 

// Hàm tạo kết nối CSDL 
function get_db_connection() {
    $conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, DB_PORT);

    if ($conn->connect_error) {
        error_log("Lỗi kết nối CSDL: " . $conn->connect_error);
        throw new Exception("Lỗi kết nối đến cơ sở dữ liệu.");
    }
    
    $conn->set_charset("utf8mb4");
    return $conn;
}

// Kiểm tra phương thức yêu cầu 
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $response['message'] = 'Phương thức yêu cầu không hợp lệ. Chỉ chấp nhận POST.';
    http_response_code(405);
    echo json_encode($response);
    exit;
}

// Lấy và kiểm tra dữ liệu đầu vào 
$input = json_decode(file_get_contents('php://input'), true);
$familyId = $input['IDGiaDinh'] ?? null;

if (!isset($familyId) || !is_numeric($familyId) || (int)$familyId <= 0) {
    http_response_code(400);
    $response['message'] = 'ID Gia Đình không hợp lệ hoặc bị thiếu.';
    echo json_encode($response);
    exit;
}

$familyId = (int)$familyId;
$affected_members = 0; // Khởi tạo biến này để tránh lỗi "Undefined variable"

try {
    $conn = get_db_connection();

    $conn->autocommit(false); 
    
    // CẬP NHẬT KHÓA NGOẠI: Đặt IDGiaDinh của TẤT CẢ thành viên liên kết về NULL
    $sql_update_members = "UPDATE thongtincanhan SET IDGiaDinh = NULL WHERE IDGiaDinh = ?";
    $stmt_update = $conn->prepare($sql_update_members);
    $stmt_update->bind_param("i", $familyId);
    
    if (!$stmt_update->execute()) {
        throw new Exception("Lỗi khi cập nhật thành viên liên kết: " . $stmt_update->error);
    }
    $affected_members = $stmt_update->affected_rows;
    $stmt_update->close();

    // Xóa thông tin Gia Đình
    $sql_family = "DELETE FROM giadinh WHERE IDGiaDinh = ?";
    $stmt_family = $conn->prepare($sql_family);
    $stmt_family->bind_param("i", $familyId);

    if ($stmt_family->execute()) {
        if ($stmt_family->affected_rows > 0) {
            $conn->commit();
            $response['success'] = true;
            $response['message'] = 'Xóa Gia Đình thành công. Đã cập nhật lại ' . $affected_members . ' thành viên liên kết.';
        } else {
            $conn->rollback();
            $response['message'] = 'Không tìm thấy Gia Đình với ID này để xóa.';
        }
    } else {
        throw new Exception("Lỗi khi xóa Gia Đình: " . $stmt_family->error);
    }

    $stmt_family->close();

} catch (Exception $e) {
    if (isset($conn)) {
        $conn->rollback();
    }
    $response['message'] = 'Lỗi hệ thống hoặc CSDL: ' . $e->getMessage();
    http_response_code(500);
} finally {
    if (isset($conn)) {
        $conn->autocommit(true); 
        $conn->close();
    }
}

echo json_encode($response);
?>