<?php
require_once '../db_connect.php'; 
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *'); 

$identifier = trim($_GET['lookup_id'] ?? '');

if (empty($identifier)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Thông số tra cứu (ID Gia Đình, ID Cá Nhân hoặc Tên Thành viên) là bắt buộc.']);
    exit();
}

try {
    if ($conn->connect_error) {
        throw new Exception("Lỗi kết nối CSDL: " . $conn->connect_error);
    }
    
    $safeIdentifier = $conn->real_escape_string($identifier);
    $isID = is_numeric($identifier);
    
    $idGiaDinh = null;
    $tenThanhVien = null;
    $idThanhVien = null;

    // 1.XÁC ĐỊNH IDGiaDinh DỰA TRÊN LOẠI TRA CỨU
    if ($isID) {
                $familyCheckSql = "SELECT IDGiaDinh FROM giadinh WHERE IDGiaDinh = '$safeIdentifier' LIMIT 1";
        $familyCheckResult = $conn->query($familyCheckSql);

        if ($familyCheckResult->num_rows > 0) {
            $idGiaDinh = $safeIdentifier; 
        } else {
            $memberSql = "SELECT IDCaNhan, Ten, IDGiaDinh FROM thongtincanhan WHERE IDCaNhan = '$safeIdentifier' LIMIT 1";
            $memberResult = $conn->query($memberSql);
            $member = $memberResult->fetch_assoc();

            if ($member && !empty($member['IDGiaDinh'])) {
                $idGiaDinh = $member['IDGiaDinh'];
                $tenThanhVien = $member['Ten'];
                $idThanhVien = $member['IDCaNhan'];
            }
        }
    } else {
        $memberSql = "SELECT IDCaNhan, Ten, IDGiaDinh FROM thongtincanhan WHERE Ten LIKE '%$safeIdentifier%' LIMIT 1";
        $memberResult = $conn->query($memberSql);
        $member = $memberResult->fetch_assoc();

        if ($member && !empty($member['IDGiaDinh'])) {
            $idGiaDinh = $member['IDGiaDinh'];
            $tenThanhVien = $member['Ten'];
            $idThanhVien = $member['IDCaNhan'];
        }
    }

    if (empty($idGiaDinh)) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => "Không tìm thấy Gia Đình hoặc Thành viên tương ứng với '{$identifier}'."]);
        exit();
    }

    // 2. Tìm thông tin chi tiết Gia Đình
    $familySql = "SELECT IDGiaDinh, Ten, NoiSinh, TenNhanh FROM giadinh WHERE IDGiaDinh = '$idGiaDinh' LIMIT 1";
    $familyResult = $conn->query($familySql);
    $family = $familyResult->fetch_assoc();

    if (!$family) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => "Tìm thấy ID Gia Đình {$idGiaDinh}, nhưng không tìm thấy thông tin chi tiết Gia Đình."]);
        exit();
    }

    $family['TenThanhVien'] = $tenThanhVien;
    $family['IDThanhVien'] = $idThanhVien;
    
    echo json_encode(['success' => true, 'data' => $family]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi xử lý server: ' . $e->getMessage()]);
}
?>