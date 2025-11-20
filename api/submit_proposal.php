<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
require_once '../db_connect.php'; 
require_once("../PHPMailer-master/src/PHPMailer.php");
require_once("../PHPMailer-master/src/SMTP.php");
require_once("../PHPMailer-master/src/Exception.php");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// CẤU HÌNH EMAIL 
$ADMIN_EMAIL = 'hoangviet07501@gmail.com';      // Email Admin nhận thông báo
$SMTP_USER = 'ad.mjn140224@gmail.com';        // Tài khoản Email Gửi đi
$SMTP_PASS = 'ixvumexurvkijebm';

// Hàm tiện ích để đóng kết nối/stmt và xuất lỗi JSON
function exit_with_error($message, $conn = null, $stmt = null) {
    if ($stmt) $stmt->close();
    if ($conn) $conn->close();
    echo json_encode(["success" => false, "message" => $message]);
    exit;
}

// HÀM GỬI EMAIL THÔNG BÁO CHO ADMIN 
function sendAdminNotification($proposerName, $proposalIssue, $adminEmail, $smtpUser, $smtpPass) {
    global $conn; 
    
    $mail = new PHPMailer(true);

    try {
        // Cấu hình Server
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com'; 
        $mail->SMTPAuth   = true;
        $mail->Username   = $smtpUser;
        $mail->Password   = $smtpPass;
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port       = 465;
        $mail->CharSet    = 'UTF-8';

        // Người gửi và Người nhận
        $mail->setFrom($smtpUser, 'Hệ thống Đề xuất');
        $mail->addAddress($adminEmail, 'Quản trị viên');
        
        // Nội dung Email
        $mail->isHTML(true);
        $mail->Subject = '🔔 THÔNG BÁO: CÓ ĐỀ XUẤT MỚI VỪA ĐƯỢC GỬI';
        
        $htmlBody = "
            <html>
            <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
                <h2>Đề xuất mới vừa được gửi</h2>
                <p>Một thành viên vừa gửi đề xuất thông qua hệ thống. Vui lòng kiểm tra và xử lý.</p>
                
                <hr>
                
                <h3>Chi tiết đề xuất:</h3>
                <p><strong>Người gửi:</strong> " . htmlspecialchars($proposerName) . "</p>
                <p><strong>Nội dung:</strong></p>
                <div style='border: 1px solid #ccc; padding: 10px; background-color: #f9f9f9;'>
                    " . nl2br(htmlspecialchars($proposalIssue)) . "
                </div>
                
                <p style='margin-top: 20px;'>Cảm ơn,<br>Hệ thống Quản lý Gia phả</p>
            </body>
            </html>
        ";
        $mail->Body = $htmlBody;

        $mail->send();
        return true; 
        
    } catch (Exception $e) {
        error_log("LỖI GỬI EMAIL ĐỀ XUẤT: {$mail->ErrorInfo}");
        return false; 
    }
}

$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);
if ($conn->connect_error) {
    exit_with_error("Kết nối CSDL thất bại: " . $conn->connect_error, $conn);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);

    $proposerName = trim($data['proposerName'] ?? '');
    $proposalIssue = trim($data['proposalIssue'] ?? '');
    $userId = $data['userId'] ?? null; 

    if (empty($proposerName) || empty($proposalIssue)) {
        exit_with_error("Vui lòng nhập đầy đủ Họ tên và Nội dung đề xuất.", $conn);
    }
    
    $userId = ($userId === null || $userId === '') ? NULL : (int)$userId; 

    // Chuẩn bị truy vấn
    $stmt = $conn->prepare("
        INSERT INTO de_xuat_sua_doi (HoTenNguoiDeXuat, NoiDungDeXuat, IDNguoiDung)
        VALUES (?, ?, ?)
    ");
    
    // Sử dụng "ssi" và kiểm tra lỗi
    if (!$stmt->bind_param("ssi", $proposerName, $proposalIssue, $userId)) {
        exit_with_error("Lỗi khi liên kết tham số: " . $stmt->error, $conn, $stmt);
    }
    
    if ($stmt->execute()) {
        // GỬI EMAIL SAU KHI LƯU CSDL THÀNH CÔNG 
        $email_success = sendAdminNotification(
            $proposerName, 
            $proposalIssue, 
            $ADMIN_EMAIL, 
            $SMTP_USER, 
            $SMTP_PASS
        );

        // Báo thành công cho Frontend
        $message = "Đề xuất đã được lưu thành công.";
        if ($email_success) {
            $message .= " Quản trị viên đã nhận được thông báo qua email.";
        } else {
             // Báo lỗi nhẹ nếu email không gửi được (nhưng đề xuất đã lưu)
            $message .= " LƯU Ý: Không thể gửi email thông báo cho Admin."; 
        }
        
        echo json_encode([
            "success" => true,
            "message" => "Đề xuất đã được lưu thành công."
        ]);
    } else {
        exit_with_error("Lỗi khi chèn đề xuất vào CSDL: " . $stmt->error, $conn, $stmt);
    }

    $stmt->close();

} else {
    echo json_encode(["success" => false, "message" => "Phương thức không hợp lệ."]);
}

$conn->close();
?>