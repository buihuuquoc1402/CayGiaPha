<?php
header('Content-Type: application/json');

// Cấu hình CSDL
define('DB_SERVER', '127.0.0.1');
define('DB_USERNAME', 'root');
define('DB_PASSWORD', '');
define('DB_NAME', 'caygiapha'); 
define('DB_PORT', 3307); 

$response = ['success' => false, 'message' => '', 'data' => []];

function get_db_connection() {
    $conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, DB_PORT);

    if ($conn->connect_error) {
        throw new Exception("Lỗi kết nối đến cơ sở dữ liệu: " . $conn->connect_error);
    }
    $conn->set_charset("utf8mb4");
    return $conn;
}

try {
    $conn = get_db_connection();

    $sql = "
        SELECT 
            TTC.IDCaNhan, 
            TTC.IDGiaDinh, 
            TTC.Ten, 
            TTC.GioiTinh, 
            TTC.TheHe,
            TTC.NgaySinh, 
            TTC.NgayMat, 
            TTC.NoiSinh, 
            TTC.Email, 
            TTC.SoDienThoai, 
            TTC.NgayTao, 
            TTC.NgayCapNhat,
            
            -- Hôn nhân: IDKetHon, TrangThaiHonNhan, IDDoiTac
            TTC_HN.IDKetHon AS IDKetHon,
            TTC_HN.TrangThaiHonNhan,
            TTC_HN.IDDoiTac,
            
            -- Quan hệ Cha/Mẹ
            QHC.IDCha AS ParentIDCha,
            QHC.IDMe AS ParentIDMe,
            QHC.LoaiQuanHe AS LoaiQuanHe
            
        FROM 
            thongtincanhan AS TTC
            
        -- Nối Quan hệ Con cái: CHỈ XÉT KHI NGƯỜI ĐÓ LÀ CON
        LEFT JOIN quanheconcai AS QHC ON TTC.IDCaNhan = QHC.IDCon 
        
        -- LEFT JOIN SUBQUERY để lấy thông tin hôn nhân GẦN NHẤT/DUY NHẤT
        LEFT JOIN (
            SELECT
                HN.IDKetHon, -- 🛑 ĐÃ SỬA: Dùng IDKetHon
                HN.TrangThai AS TrangThaiHonNhan,
                CASE 
                    WHEN T.IDCaNhan = HN.IDVoChong1 THEN HN.IDVoChong2
                    WHEN T.IDCaNhan = HN.IDVoChong2 THEN HN.IDVoChong1
                    ELSE NULL
                END AS IDDoiTac,
                T.IDCaNhan
            FROM 
                thongtincanhan AS T
            JOIN 
                honnhan AS HN ON T.IDCaNhan = HN.IDVoChong1 OR T.IDCaNhan = HN.IDVoChong2
            -- Chọn IDKetHon lớn nhất (Giả sử là hôn nhân gần nhất/mới nhất)
            WHERE 
                HN.IDKetHon = ( -- 🛑 ĐÃ SỬA: Dùng IDKetHon
                    SELECT MAX(IDKetHon) 
                    FROM honnhan 
                    WHERE (IDVoChong1 = T.IDCaNhan OR IDVoChong2 = T.IDCaNhan)
                )
        ) AS TTC_HN ON TTC.IDCaNhan = TTC_HN.IDCaNhan
            
        ORDER BY 
            TTC.IDCaNhan ASC
    ";
            
    $result = $conn->query($sql);
    
    if ($result === false) {
        throw new Exception("Lỗi truy vấn: " . $conn->error);
    }

    $members = [];
    while ($row = $result->fetch_assoc()) {
        $members[] = $row;
    }

    $response['success'] = true;
    $response['data'] = $members;
    $response['message'] = "Truy vấn danh sách thành công.";
    
    if (isset($conn)) {
        $conn->close();
    }

} catch (Exception $e) {
    $response['message'] = $e->getMessage();
    http_response_code(500);
    if (isset($conn)) {
        $conn->close();
    }
}

echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>