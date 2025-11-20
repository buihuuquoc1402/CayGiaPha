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

$SMTP_USER = 'ad.mjn140224@gmail.com';
$SMTP_PASS = 'ixvumexurvkijebm';

// Hàm tiện ích xuất lỗi JSON
function exit_with_error($message, $conn = null, $stmt = null) {
    if ($stmt) $stmt->close();
    if ($conn) $conn->close();
    echo json_encode(["success" => false, "message" => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

// HÀM XỬ LÝ GỬI EMAIL THÔNG BÁO HÀNG LOẠT 
function getAllMemberEmails($conn) {
    $emails = [];

    $sql = "SELECT Email FROM thongtincanhan WHERE Email IS NOT NULL AND Email != ''";
    $result = $conn->query($sql);

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $email = trim($row['Email']);
            if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $emails[] = $email;
            }
        }
    }
    return $emails;
}

function sendEventNotificationToAll($conn, $eventData, $smtpUser, $smtpPass) {
    $recipients = getAllMemberEmails($conn);

    if (empty($recipients)) {
        error_log("Không có email thành viên nào để gửi thông báo sự kiện.");
        return false;
    }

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

        $mail->Subject = '🎉 THÔNG BÁO SỰ KIỆN GIA PHẢ: ' . $eventData['TieuDe'];
        $mail->isHTML(true);

        $htmlBody = "
            <html>
            <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
                <h2>Thông báo Sự kiện Quan trọng: " . htmlspecialchars($eventData['TieuDe']) . "</h2>
                <p>Sự kiện đã được chính thức phê duyệt và lên lịch:</p>
                <table border='0' cellspacing='0' cellpadding='5' style='width: 100%; max-width: 500px; border: 1px solid #ddd;'>
                    <tr><td><strong>Ngày Dương lịch:</strong></td><td>" . htmlspecialchars($eventData['NgayDienRaSuKien']) . "</td></tr>
                    <tr><td><strong>Ngày Âm lịch:</strong></td><td>" . htmlspecialchars($eventData['NgayAmLich']) . "</td></tr>
                    <tr><td><strong>Thời gian:</strong></td><td>" . htmlspecialchars($eventData['ChiTietThoiGian']) . "</td></tr>
                    <tr><td><strong>Địa điểm:</strong></td><td>" . htmlspecialchars($eventData['DiaDiem']) . "</td></tr>
                    <tr><td><strong>Mô tả:</strong></td><td>" . nl2br(htmlspecialchars($eventData['MoTa'])) . "</td></tr>
                </table>
                <p style='margin-top: 20px;'>Kính mời tất cả các thành viên tham gia!<br>Ban Quản lý Sự kiện.</p>
            </body>
            </html>
        ";

        $mail->Body = $htmlBody;

        foreach ($recipients as $email) {
            $mail->addBCC($email);
        }

        $mail->send();
        return true;

    } catch (Exception $e) {
        error_log("Lỗi Gửi Email Sự kiện Hàng Loạt: {$mail->ErrorInfo}");
        return false;
    }
}


$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);

if ($conn->connect_error) {
    exit_with_error("Kết nối CSDL thất bại: " . $conn->connect_error, $conn);
}

$conn->set_charset("utf8mb4");

$response = ["success" => false, "message" => "Yêu cầu không hợp lệ."];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);

    if ($data === null || !isset($data['id']) || !isset($data['status'])) {
        exit_with_error("Dữ liệu thiếu (Thiếu ID sự kiện hoặc Trạng thái mới).", $conn);
    }

    $eventId = (int)$data['id'];
    $newStatus = $data['status'];

    $validStatuses = ['Đã Duyệt', 'Từ Chối'];
    if (!in_array($newStatus, $validStatuses)) {
        exit_with_error("Trạng thái không hợp lệ.", $conn);
    }

    $sql_update = "UPDATE sukien SET TrangThai = ? WHERE IDSukien = ?";

    $stmt = $conn->prepare($sql_update);

    if (!$stmt) {
        exit_with_error("Lỗi chuẩn bị truy vấn: " . $conn->error, $conn);
    }

    $stmt->bind_param("si", $newStatus, $eventId);

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {

            $response["success"] = true;
            $response["message"] = "Đã cập nhật sự kiện ID {$eventId} sang trạng thái '{$newStatus}'.";

            if ($newStatus === 'Đã Duyệt') {

                $sql_select = "
                    SELECT TieuDe, NgayDienRaSuKien, NgayAmLich, ChiTietThoiGian, DiaDiem, MoTa
                    FROM sukien WHERE IDSukien = ?
                ";

                $select_stmt = $conn->prepare($sql_select);

                if (!$select_stmt) {
                    $response["message"] .= " (Lỗi CSDL khi chuẩn bị lấy chi tiết sự kiện).";
                } else {
                    $select_stmt->bind_param("i", $eventId);
                    $select_stmt->execute();
                    $result = $select_stmt->get_result();
                    $eventData = $result->fetch_assoc();
                    $select_stmt->close();

                    if ($eventData) {
                        $mail_result = sendEventNotificationToAll(
                            $conn,
                            $eventData,
                            $SMTP_USER,
                            $SMTP_PASS
                        );

                        if ($mail_result) {
                            $response["message"] .= " (Email thông báo đã được gửi đến thành viên).";
                        } else {
                            $response["message"] .= " (LƯU Ý: Lỗi khi gửi email thông báo hàng loạt. Kiểm tra log PHP).";
                        }
                    } else {
                        $response["message"] .= " (LƯU Ý: Không tìm thấy dữ liệu sự kiện để gửi thông báo.)";
                    }
                }
            }

        } else {
            $response["message"] = "Không tìm thấy sự kiện ID {$eventId} để cập nhật hoặc trạng thái không thay đổi.";
        }

    } else {
        $response["message"] = "Lỗi CSDL: " . $stmt->error;
        error_log("Lỗi UPDATE trạng thái sự kiện: " . $stmt->error);
    }

    $stmt->close();
}

$conn->close();
echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>
