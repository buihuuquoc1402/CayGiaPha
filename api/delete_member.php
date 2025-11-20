<?php
header('Content-Type: application/json');

define('DB_SERVER', '127.0.0.1');
define('DB_USERNAME', 'root');
define('DB_PASSWORD', '');
define('DB_NAME', 'caygiapha'); 
define('DB_PORT', 3307); 
// -----------------------------------------------------------------

$response = ['success' => false, 'message' => ''];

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

// Kiểm tra phương thức yêu cầu (chỉ chấp nhận POST)
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $response['message'] = 'Phương thức yêu cầu không hợp lệ. Chỉ chấp nhận POST.';
    http_response_code(405);
    echo json_encode($response);
    exit;
}

// Lấy và kiểm tra dữ liệu đầu vào
$input = json_decode(file_get_contents('php://input'), true);
$personId = $input['IDCaNhan'] ?? null;

if (!isset($personId) || !is_numeric($personId) || (int)$personId <= 0) {
    $response['message'] = 'ID Cá Nhân không hợp lệ hoặc bị thiếu.';
    http_response_code(400);
    echo json_encode($response);
    exit;
}

$personId = (int)$personId;

try {
    $conn = get_db_connection();
    
    $conn->autocommit(false); 

    // Xóa các mối quan hệ liên quan trong QuanHeConCai
    $sql_relation = "DELETE FROM quanheconcai WHERE IDCha = ? OR IDMe = ? OR IDCon = ?";
    $stmt_relation = $conn->prepare($sql_relation);
    $stmt_relation->bind_param("iii", $personId, $personId, $personId);
    
    if (!$stmt_relation->execute()) {
        throw new Exception("Lỗi khi xóa các mối quan hệ: " . $stmt_relation->error);
    }
    $stmt_relation->close();

    $sql_marriage = "DELETE FROM honnhan WHERE IDVoChong1 = ? OR IDVoChong2 = ?";
    $stmt_marriage = $conn->prepare($sql_marriage);
    $stmt_marriage->bind_param("ii", $personId, $personId);
    
    if (!$stmt_marriage->execute()) {
        throw new Exception("Lỗi khi xóa quan hệ hôn nhân: " . $stmt_marriage->error);
    }
    $stmt_marriage->close();

    // Xóa thông tin Cá Nhân
    $sql_person = "DELETE FROM thongtincanhan WHERE IDCaNhan = ?";
    $stmt_person = $conn->prepare($sql_person);
    $stmt_person->bind_param("i", $personId);

    if ($stmt_person->execute()) {
        if ($stmt_person->affected_rows > 0) {
            $conn->commit();
            $response['success'] = true;
            $response['message'] = 'Xóa thành viên và các mối quan hệ liên quan thành công.';
        } else {
            $conn->rollback();
            $response['message'] = 'Không tìm thấy thành viên với ID này để xóa.';
        }
    } else {
        throw new Exception("Lỗi khi xóa thành viên: " . $stmt_person->error);
    }

    $stmt_person->close();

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