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

// Lấy ID và LoaiQuanHe từ dữ liệu
$idCha = $data['IDCha'] ?? null;
$idMe = $data['IDMe'] ?? null;
$idCon = $data['IDCon'] ?? null;
$loaiQuanHe = trim($data['LoaiQuanHe'] ?? null);

// Xử lý LoaiQuanHe rỗng thành NULL
if (empty($loaiQuanHe)) {
    $loaiQuanHe = null;
}

// Hàm kiểm tra và chuyển về NULL nếu không phải số nguyên dương hợp lệ
$validate_id = function($id) {
    return filter_var($id, FILTER_VALIDATE_INT, array('options' => array('min_range' => 1))) ? $id : null;
};

// 1. Xử lý và gán NULL cho các ID không hợp lệ/thiếu
$idCha = $validate_id($idCha);
$idMe = $validate_id($idMe);
$idCon = $validate_id($idCon);

// 2. Kiểm tra dữ liệu bắt buộc TỐI THIỂU
if (!$idCon) {
    $response["message"] = "ID Con phải là số nguyên dương hợp lệ.";
    echo json_encode($response);
    exit;
}
if (!$idCha && !$idMe) {
    $response["message"] = "Phải cung cấp ít nhất ID Cha hoặc ID Mẹ.";
    echo json_encode($response);
    exit;
}

try {
    // 3. Xây dựng truy vấn kiểm tra tồn tại (Chỉ kiểm tra các ID KHÔNG phải NULL)
    $checkIds = [];
    $types = "";
    $placeholders = [];

    if ($idCha) {
        $checkIds[] = $idCha;
        $types .= "i";
        $placeholders[] = '?';
    }
    if ($idMe) {
        $checkIds[] = $idMe;
        $types .= "i";
        $placeholders[] = '?';
    }
    if ($idCon) { 
        $checkIds[] = $idCon;
        $types .= "i";
        $placeholders[] = '?';
    }
    
    // Số lượng ID chúng ta mong đợi tìm thấy trong CSDL
    $expectedCount = count($checkIds); 

    if ($expectedCount > 0) {
        $inClause = implode(', ', $placeholders);
        $checkSql = "SELECT COUNT(IDCaNhan) AS count FROM thongtincanhan WHERE IDCaNhan IN ($inClause)";
        $checkStmt = $conn->prepare($checkSql);
        
        // Sử dụng call_user_func_array để bind_param linh hoạt với số lượng ID thay đổi
        $bind_params = array_merge([$types], $checkIds);
        
        // Cần truyền các tham chiếu vào call_user_func_array
        $bind_refs = [];
        foreach ($bind_params as $key => $value) {
            $bind_refs[$key] = &$bind_params[$key];
        }

        call_user_func_array([$checkStmt, 'bind_param'], $bind_refs);
        
        $checkStmt->execute();
        $checkResult = $checkStmt->get_result()->fetch_assoc();
        $checkStmt->close();

        // Nếu số lượng tìm thấy không khớp với số lượng ID hợp lệ đã gửi
        if ($checkResult['count'] != $expectedCount) {
            $response["message"] = "Một hoặc nhiều ID Cá Nhân (Cha/Mẹ/Con) không tồn tại trong database.";
            echo json_encode($response);
            exit;
        }
    }
    
    // 4. Chèn Quan Hệ Con Cái (Sử dụng NULL cho các ID thiếu)
    $insertSql = "INSERT INTO quanheconcai (IDCha, IDMe, IDCon, LoaiQuanHe) VALUES (?, ?, ?, ?)";
    $insertStmt = $conn->prepare($insertSql);

    $insertStmt->bind_param("iiis", $idCha, $idMe, $idCon, $loaiQuanHe);

    if ($insertStmt->execute()) {
        $response["success"] = true;
        $response["message"] = "Quan hệ cha mẹ - con cái đã được thêm thành công.";
    } else {
        // Xử lý lỗi trùng lặp 
        if ($conn->errno === 1062) { 
            $response["message"] = "Quan hệ này đã tồn tại trong database.";
        } else {
            $response["message"] = "Lỗi thực thi truy vấn thêm quan hệ: " . $conn->error;
        }
    }

    $insertStmt->close();

} catch (\Throwable $th) {
    $response["message"] = "Lỗi hệ thống: " . $th->getMessage();
} finally {
    if (isset($conn) && $conn instanceof mysqli && $conn->ping()) {
        $conn->close();
    }
}

echo json_encode($response);
?>