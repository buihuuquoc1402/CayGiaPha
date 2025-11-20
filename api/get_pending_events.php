<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");

// 1. Kết nối Database
require_once '../db_connect.php'; 

$conn->set_charset("utf8mb4");

// 2. Truy vấn chỉ các sự kiện đang chờ duyệt 
$sql = "SELECT 
            IDSukien AS id, 
            TieuDe AS title, 
            NgayDienRaSukien AS date, 
            DiaDiem AS location, 
            MoTa AS note, 
            NgayAmLich AS lunarDate
        FROM sukien 
        WHERE TrangThai = 'Chờ Duyệt' 
        ORDER BY NgayDienRaSukien ASC";

$result = $conn->query($sql);
$pendingEvents = [];

if ($result) {
    while($row = $result->fetch_assoc()) {
        $formattedDate = $row['date'] ? date('d/m/Y', strtotime($row['date'])) : '';
        
        // Chuẩn bị mảng dữ liệu trả về 
        $pendingEvents[] = [
            'id' => $row['id'],
            'title' => $row['title'],
            'date' => $formattedDate, 
            'location' => $row['location'],
            'note' => $row['note'],
            'lunarDate' => $row['lunarDate']
        ];
    }
} else {
    error_log("Lỗi CSDL khi tải sự kiện chờ duyệt: " . $conn->error);
    http_response_code(500); 
    echo json_encode(["error" => "Lỗi CSDL: " . $conn->error]);
    exit;
}

$conn->close();

echo json_encode($pendingEvents, JSON_UNESCAPED_UNICODE);
?>