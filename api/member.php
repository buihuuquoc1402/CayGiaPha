<?php
header("Access-Control-Allow-Origin: *");
header('Content-Type: application/json; charset=utf-8');

error_reporting(0); 
ini_set('display_errors', 0);

require_once '../db_connect.php'; 

// Kiểm tra kết nối CSDL
if (!isset($conn) || $conn->connect_error) {
    http_response_code(500);
    echo json_encode(["message" => "Lỗi kết nối CSDL: " . ($conn->connect_error ?? 'Không rõ lỗi')]);
    die();
}

// Kiểm tra phương thức request
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["message" => "Phương thức không hợp lệ. Chỉ chấp nhận GET."]);
    $conn->close();
    die();
}

// XỬ LÝ rootId TỪ THAM SỐ GET
// Mặc định là 1 (ID Khởi Tổ)
$rootId = isset($_GET['rootId']) ? (int)$_GET['rootId'] : 1; 

$rawMembers = [];
$marriages = [];

// Truy vấn toàn bộ dữ liệu (cần thiết cho logic lọc đệ quy PHP)
$sql = "
    SELECT 
        TCN.IDCaNhan AS id,
        TCN.Ten,
        TCN.GioiTinh,
        TCN.TheHe AS generation,
        TCN.URLAnh AS image_url, 
        TCN.NgaySinh,
        TCN.NgayMat,
        QHCC.IDCha AS pid,
        QHCC.IDMe AS mid
    FROM ThongTinCaNhan TCN
    LEFT JOIN QuanHeConCai QHCC ON QHCC.IDCon = TCN.IDCaNhan
    ORDER BY TCN.TheHe ASC, TCN.IDCaNhan ASC
";

$result = $conn->query($sql);

if ($result) {
    while ($row = $result->fetch_assoc()) {
        $row['id'] = (int)$row['id'];
        $row['pid'] = isset($row['pid']) ? (int)$row['pid'] : null;
        $row['mid'] = isset($row['mid']) ? (int)$row['mid'] : null;
        $row['generation'] = isset($row['generation']) ? (int)$row['generation'] : 0;
        $row['image_url'] = $row['image_url'] ?? null;

        // Xử lý vai trò đặc biệt và tạo trường 'name'
        $ten = $row['Ten'] ?? 'Không rõ tên';
        $extra = '';

        if (strpos($ten, '(Khởi Tổ)') !== false) {
            $extra = 'Khởi Tổ';
            $ten = str_replace(' (Khởi Tổ)', '', $ten);
        } elseif (strpos($ten, '(Vợ Tổ)') !== false) {
            $extra = 'Vợ Tổ';
            $ten = str_replace(' (Vợ Tổ)', '', $ten);
        } elseif (strpos($ten, '(Admin)') !== false) {
            $extra = 'Admin';
            $ten = str_replace(' (Admin)', '', $ten);
        }

        $row['name'] = trim($ten) . ($extra ? " ($extra)" : '');

        $rawMembers[$row['id']] = $row;
    }
} else {
    http_response_code(500);
    echo json_encode(["message" => "Lỗi truy vấn thành viên: " . $conn->error]);
    $conn->close();
    die();
}

// Truy vấn Hôn nhân
$sqlMarriage = "
    SELECT IDVoChong1, IDVoChong2
    FROM HonNhan
    WHERE TrangThai = 'Đã Kết Hôn'
";
$resMarriage = $conn->query($sqlMarriage);

if ($resMarriage) {
    while ($m = $resMarriage->fetch_assoc()) {
        $id1 = (int)$m['IDVoChong1'];
        $id2 = (int)$m['IDVoChong2'];
        if ($id1 && $id2) {
            $marriages[$id1] = $id2;
            $marriages[$id2] = $id1;
        }
    }
} else {
    http_response_code(500);
    echo json_encode(["message" => "Lỗi truy vấn hôn nhân: " . $conn->error]);
    $conn->close();
    die();
}


// LOGIC LỌC ĐỆ QUY PHP (Nếu rootId > 1)
$filteredMembers = $rawMembers;

if ($rootId > 1 && isset($rawMembers[$rootId])) {
    $currentRoot = $rawMembers[$rootId];
    $rootGeneration = $currentRoot['generation'];
    
    // Tạm gán spouse_id vào $rawMembers để hàm đệ quy có thể tìm được con chung
    foreach ($rawMembers as $id => &$m) {
        $m['spouse_id'] = isset($marriages[$id]) ? (int)$marriages[$id] : null;
    }
    unset($m); // Bỏ tham chiếu
    
    /**
     * Hàm đệ quy tìm tất cả ID con cháu từ một ID cha/mẹ cho trước.
     * @param int $parentId ID của thành viên cha/mẹ.
     * @param array $members Mảng dữ liệu toàn bộ thành viên.
     * @return array Danh sách các ID con cháu (bao gồm cả parentId).
     */
    function findDescendantIds($parentId, $members) {
        static $descendantsFound = []; 
        
        if (in_array($parentId, $descendantsFound)) {
            return [];
        }
        $descendantsFound[] = $parentId;
        
        $descendants = [$parentId];
        
        foreach ($members as $member) {
            if ($member['pid'] === $parentId || ($member['spouse_id'] === $parentId)) {
                 $descendants = array_merge($descendants, findDescendantIds($member['id'], $members));
            }
        }
        return array_unique($descendants);
    }
    
    // Chạy đệ quy
    $descendantIds = findDescendantIds($rootId, $rawMembers);
    
    $filteredMembers = [];
    foreach ($rawMembers as $id => $member) {
        if (in_array($id, $descendantIds)) {
            $member['generation'] = $member['generation'] - $rootGeneration + 1;
            
            if ($member['id'] === $rootId) {
                $member['pid'] = null; 
            }
            
            $filteredMembers[$id] = $member;
        }
    }
}


// GÁN spouse_id VÀ CHUẨN HÓA DỮ LIỆU CUỐI CÙNG
$finalMembers = [];

foreach ($filteredMembers as $id => $m) {
    $m['spouse_id'] = isset($marriages[$id]) ? (int)$marriages[$id] : null;
    unset($m['mid']); 
    $finalMembers[] = $m;
}

echo json_encode($finalMembers, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
$conn->close();
?>