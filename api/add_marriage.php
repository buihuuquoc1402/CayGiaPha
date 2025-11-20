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

// Lấy ID và các trường khác
$idVC1 = $data['IDVC1'] ?? null;
$idVC2 = $data['IDVC2'] ?? null;
$trangThai = trim($data['TrangThai'] ?? '');
$ngayBatDau = $data['NgayBatDau'] ?? null;

// Xử lý giá trị rỗng thành NULL
if (empty($ngayBatDau)) $ngayBatDau = null;

// Kiểm tra tính hợp lệ của ID
if (!filter_var($idVC1, FILTER_VALIDATE_INT, array('options' => array('min_range' => 1))) ||
    !filter_var($idVC2, FILTER_VALIDATE_INT, array('options' => array('min_range' => 1))) ||
    empty($trangThai)) {
    $response["message"] = "ID Vợ/Chồng và Trạng thái phải hợp lệ.";
    echo json_encode($response);
    exit;
}

try {
    // Kiểm tra xem 2 ID có tồn tại và khác nhau không 
    $checkSql = "SELECT COUNT(IDCaNhan) AS count FROM thongtincanhan WHERE IDCaNhan IN (?, ?)";
    $checkStmt = $conn->prepare($checkSql);
    $checkStmt->bind_param("ii", $idVC1, $idVC2);
    $checkStmt->execute();
    $checkResult = $checkStmt->get_result()->fetch_assoc();
    $checkStmt->close();

    if ($checkResult['count'] != 2) {
        $response["message"] = "Một hoặc cả hai ID Cá Nhân không tồn tại trong database.";
        echo json_encode($response);
        exit;
    }
    
    // Chèn Quan Hệ Hôn Nhân
    $insertSql = "INSERT INTO honnhan (IDVoChong1, IDVoChong2, NgayBatDau, TrangThai) VALUES (?, ?, ?, ?)";
    $insertStmt = $conn->prepare($insertSql);

    $insertStmt->bind_param("iiss", $idVC1, $idVC2, $ngayBatDau, $trangThai);

    if ($insertStmt->execute()) {
        $response["success"] = true;
        $response["message"] = "Quan hệ hôn nhân đã được thêm thành công.";
    } else {
        if ($conn->errno === 1062) {
            $response["message"] = "Quan hệ hôn nhân này đã tồn tại trong database (ID trùng lặp).";
        } else {
            $response["message"] = "Lỗi thực thi truy vấn thêm quan hệ: " . $conn->error;
        }
    }

    $insertStmt->close();

} catch (\Throwable $th) {
    $response["message"] = "Lỗi hệ thống: " . $th->getMessage();
} finally {
    if (isset($conn) && $conn) {
        $conn->close();
    }
}

echo json_encode($response);
?>