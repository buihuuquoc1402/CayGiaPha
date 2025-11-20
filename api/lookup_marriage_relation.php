<?php
require_once '../db_connect.php'; 
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *'); 

// 1. Xác định phương thức tra cứu 
$lookupValue = null;
$lookupField = null;

if (isset($_GET['id']) && !empty($_GET['id'])) {
    $lookupValue = trim($_GET['id']);
    $lookupField = 'IDKetHon';
} elseif (isset($_GET['name']) && !empty($_GET['name'])) {
    $lookupValue = trim($_GET['name']);
    $lookupField = 'TenVC'; 
} else {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Thông số tra cứu (ID hoặc Tên) là bắt buộc.']);
    exit();
}

// 2. Thực hiện truy vấn 
try {
    if ($conn->connect_error) {
        throw new Exception("Lỗi kết nối CSDL: " . $conn->connect_error);
    }
    
    $sql = "SELECT 
        KH.IDKetHon, KH.IDVoChong1, KH.IDVoChong2, KH.NgayBatDau, KH.TrangThai,
        VC1.Ten AS TenVC1,
        VC2.Ten AS TenVC2
        FROM honnhan KH
        JOIN thongtincanhan VC1 ON KH.IDVoChong1 = VC1.IDCaNhan
        JOIN thongtincanhan VC2 ON KH.IDVoChong2 = VC2.IDCaNhan
        WHERE ";

    if ($lookupField == 'IDKetHon') {
        $safeValue = $conn->real_escape_string($lookupValue);
        $sql .= "KH.IDKetHon = '$safeValue' LIMIT 1";
    } else { 
        $safeValue = '%' . $conn->real_escape_string($lookupValue) . '%';
        $sql .= "(VC1.Ten LIKE '$safeValue' OR VC2.Ten LIKE '$safeValue') LIMIT 1"; 
    }

    $result = $conn->query($sql);
    
    if ($result === false) {
        throw new Exception("Lỗi truy vấn SQL: " . $conn->error);
    }

    $marriage = $result->fetch_assoc();

    if ($marriage) {
        echo json_encode(['success' => true, 'data' => $marriage]);
    } else {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => "Không tìm thấy quan hệ hôn nhân nào cho: " . $lookupValue]);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi xử lý server: ' . $e->getMessage()]);
} 
?>