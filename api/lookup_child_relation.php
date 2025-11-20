<?php
require_once '../db_connect.php'; 
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 

// 1. Xác định phương thức tra cứu
$lookupValue = null;
$lookupField = null;

if (isset($_GET['con_id']) && !empty($_GET['con_id'])) {
    $lookupValue = trim($_GET['con_id']);
    $lookupField = 'IDCon';
} elseif (isset($_GET['id']) && !empty($_GET['id'])) {
    // Tra cứu bằng ID Quan Hệ
    $lookupValue = trim($_GET['id']);
    $lookupField = 'IDQuanHe';
} elseif (isset($_GET['name']) && !empty($_GET['name'])) {
    // Tra cứu bằng Tên Con
    $lookupValue = trim($_GET['name']);
    $lookupField = 'TenCon'; 
} else {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Thông số tra cứu (con_id, id, hoặc name) là bắt buộc.']);
    exit();
}

// 2. Thực hiện truy vấn
try {
    if ($conn->connect_error) {
        throw new Exception("Lỗi kết nối CSDL: " . $conn->connect_error);
    }
        $sql = "SELECT 
        QH.IDQuanHe, QH.IDCha, QH.IDMe, QH.IDCon, QH.LoaiQuanHe,
        Cha.Ten AS TenCha,
        Me.Ten AS TenMe,
        Con.Ten AS TenCon
        FROM quanheconcai QH
        LEFT JOIN thongtincanhan Cha ON QH.IDCha = Cha.IDCaNhan
        LEFT JOIN thongtincanhan Me ON QH.IDMe = Me.IDCaNhan
        JOIN thongtincanhan Con ON QH.IDCon = Con.IDCaNhan
        WHERE "; 

    if ($lookupField == 'IDCon') {
        $safeValue = $conn->real_escape_string($lookupValue);
        $sql .= "QH.IDCon = '$safeValue' LIMIT 1"; 
    } elseif ($lookupField == 'IDQuanHe') {
        $safeValue = $conn->real_escape_string($lookupValue);
        $sql .= "QH.IDQuanHe = '$safeValue' LIMIT 1";
    } elseif ($lookupField == 'TenCon') { 
        $safeValue = '%' . $conn->real_escape_string($lookupValue) . '%';
        $sql .= "Con.Ten LIKE '$safeValue' LIMIT 1"; 
    } else {
         throw new Exception("Trường tra cứu không hợp lệ.");
    }

    $result = $conn->query($sql);
    
    if ($result === false) {
        throw new Exception("Lỗi truy vấn SQL: " . $conn->error);
    }

    $relation = $result->fetch_assoc();

    if ($relation) {
        echo json_encode(['success' => true, 'data' => $relation]);
    } else {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => "Không tìm thấy quan hệ nào cho: " . $lookupValue]);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi xử lý server: ' . $e->getMessage()]);
} 
?>