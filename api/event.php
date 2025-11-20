<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS"); 
header("Access-Control-Allow-Headers: Content-Type");

require_once '../db_connect.php'; 

// Chấp nhận GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') { 
    echo json_encode([]); 
    exit;
}

$conn->set_charset("utf8mb4");

// TRUY VẤN DỮ LIỆU SỰ KIỆN 
$sql = "SELECT 
            IDSukien, 
            TieuDe, 
            NgayDienRaSukien, 
            DiaDiem, 
            MoTa, 
            ChiTietThoiGian, 
            LoaiSukien,
            NgayAmLich
        FROM sukien 
        WHERE TrangThai = 'Đã Duyệt' 
        ORDER BY NgayDienRaSukien ASC"; // Sắp xếp theo ngày

$result = $conn->query($sql);

$eventData = []; 

if ($result && $result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $gregorianDateDB = $row['NgayDienRaSukien']; 

        $formattedDate = date('d/m/Y', strtotime($gregorianDateDB));

        // Chuyển chuỗi ChiTietThoiGian thành MẢNG
        $timeDetailsArray = explode(';', $row['ChiTietThoiGian']);
        $timeDetailsArray = array_map('trim', $timeDetailsArray);
        
        $lunarDateFromDB = $row['NgayAmLich'] ?? 'Không rõ'; 

        $eventData[] = [
            'id' => 'e' . $row['IDSukien'],
            'title' => $row['TieuDe'],
            'date' => $formattedDate,
            'lunarDate' => 'Nhằm ' . $lunarDateFromDB . ' âm lịch', 
            'timeDetails' => array_filter($timeDetailsArray), 
            'location' => 'Địa điểm: ' . $row['DiaDiem'],
            'note' => 'Ghi chú: ' . $row['MoTa']
        ];
    }
}

$conn->close();
echo json_encode($eventData, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
?>