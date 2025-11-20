<?php
error_reporting(E_ALL & ~E_NOTICE & ~E_WARNING);
ob_start();
header('Content-Type: application/json; charset=utf-8');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once '../db_connect.php';
require_once("../PHPMailer-master/src/PHPMailer.php");
require_once("../PHPMailer-master/src/SMTP.php");
require_once("../PHPMailer-master/src/Exception.php");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// SMTP
$SMTP_USER = 'ad.mjn140224@gmail.com';
$SMTP_PASS = 'ixvumexurvkijebm';

// Danh sách Admin nhận thông báo
$ADMIN_EMAILS = ['hoangviet07501@gmail.com'];

// Hàm xuất lỗi JSON
function exit_with_error($message, $conn = null) {
    if ($conn) $conn->close();
    if (ob_get_length()) ob_clean();
    http_response_code(400);
    echo json_encode(["success" => false, "message" => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

// Hàm gửi email thông báo admin
function notifyAdmins($adminEmails, $userData, $eventTitle, $smtpUser, $smtpPass) {
    if (empty($adminEmails)) return false;

    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = $smtpUser;
        $mail->Password   = $smtpPass;
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port       = 465;
        $mail->CharSet    = 'UTF-8';
        $mail->setFrom($smtpUser, 'Hệ thống Sự kiện Gia phả');

        foreach ($adminEmails as $adminEmail) {
            $mail->addAddress($adminEmail);
        }

        $mail->isHTML(true);
        $mail->Subject = "📌 Có sự kiện mới cần duyệt: " . htmlspecialchars($eventTitle);

        $htmlBody = "
        <html>
        <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
            <h2>Thông báo sự kiện mới</h2>
            <p>Người tổ chức vừa gửi một sự kiện đề xuất:</p>
            <ul>
                <li><strong>Họ tên người gửi:</strong> " . htmlspecialchars($userData['sender_name']) . "</li>
                <li><strong>Email:</strong> " . htmlspecialchars($userData['email']) . "</li>
                <li><strong>Tiêu đề sự kiện:</strong> " . htmlspecialchars($eventTitle) . "</li>
            </ul>
            <p>Vui lòng kiểm tra hệ thống để duyệt sự kiện.</p>
            <p>Trân trọng,<br>Hệ thống Sự kiện Gia phả</p>
        </body>
        </html>
        ";
        $mail->Body = $htmlBody;

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Lỗi gửi email thông báo Admin: {$mail->ErrorInfo}");
        return false;
    }
}

// Kết nối CSDL
$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);
if ($conn->connect_error) exit_with_error("Kết nối CSDL thất bại: " . $conn->connect_error);
$conn->set_charset("utf8mb4");

// Xử lý POST
$response = ["success" => false, "message" => "Yêu cầu không hợp lệ."];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    if (!$data) exit_with_error("Dữ liệu JSON không hợp lệ.", $conn);

    // Lấy dữ liệu
    $sender_name      = $conn->real_escape_string($data['sender_name'] ?? '');
    $sender_email     = $conn->real_escape_string($data['sender_email'] ?? '');
    $event_name       = $conn->real_escape_string($data['event_name'] ?? '');
    $lunar_date       = $conn->real_escape_string($data['lunar_date'] ?? '');
    $gregorian_date   = $conn->real_escape_string($data['gregorian_date'] ?? '');
    $location         = $conn->real_escape_string($data['location'] ?? '');
    $description      = $conn->real_escape_string($data['description'] ?? '');
    $chi_tiet_thoi_gian = $conn->real_escape_string($data['time_details'] ?? '');
    $mo_ta_day_du     = "Đề xuất từ: " . $sender_name . ". Mô tả: " . $description;
    $ngay_dien_ra     = !empty($gregorian_date) ? "'{$gregorian_date}'" : "NULL";

    // INSERT vào bảng sukien với trạng thái Chờ Duyệt
    $sql = "INSERT INTO sukien (
                TieuDe, NgayDienRaSuKien, NgayAmLich, DiaDiem, MoTa, ChiTietThoiGian, LoaiSukien, TrangThai
            ) VALUES (
                '{$event_name}', {$ngay_dien_ra}, '{$lunar_date}', '{$location}', '{$mo_ta_day_du}', '{$chi_tiet_thoi_gian}', 'Thông báo', 'Chờ Duyệt'
            )";

    if ($conn->query($sql) === TRUE) {
        $response["success"] = true;
        $response["message"] = "Đã gửi đề xuất thành công. Sự kiện đang chờ duyệt.";

        // Gửi email thông báo Admin
        $userData = ['sender_name' => $sender_name, 'email' => $sender_email];
        $mailResult = notifyAdmins($ADMIN_EMAILS, $userData, $event_name, $SMTP_USER, $SMTP_PASS);

        if ($mailResult) {
            $response["message"] .= " (Email thông báo đã gửi tới Admin).";
        } else {
            $response["message"] .= " (Lỗi gửi email thông báo Admin. Kiểm tra log PHP).";
        }

    } else {
        $response["message"] = "Lỗi CSDL: " . $conn->error;
        error_log("Lỗi INSERT sự kiện: " . $conn->error);
    }
}

$conn->close();
if (ob_get_length()) ob_end_flush();
echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>
