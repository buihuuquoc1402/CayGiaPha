<?php
ob_start(); // Bắt đầu Output Buffering

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once '../db_connect.php'; 
require_once "../PHPMailer-master/src/PHPMailer.php";
require_once "../PHPMailer-master/src/SMTP.php";
require_once "../PHPMailer-master/src/Exception.php";

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Thông tin SMTP
$SMTP_USER = 'ad.mjn140224@gmail.com';
$SMTP_PASS = 'ixvumexurvkijebm';

// Hàm xuất lỗi JSON
function exit_with_error($message, $conn = null, $stmt = null) {
    if ($stmt) $stmt->close();
    if ($conn) $conn->close();
    if (ob_get_length()) ob_clean();
    http_response_code(400);
    echo json_encode(["success" => false, "message" => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

// Lấy thông tin người dùng
function getUserData($conn, $userId) {
    $stmt = $conn->prepare("SELECT Email, TenNguoiDung FROM nguoi_dung WHERE IDNguoiDung = ?");
    if (!$stmt) return null;
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    $data = $result->fetch_assoc();
    $stmt->close();
    return $data ?: null;
}

// Gửi email thông báo trạng thái tài khoản
function sendUserStatusNotification($userData, $newStatus, $smtpUser, $smtpPass) {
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
        $mail->setFrom($smtpUser, 'Hệ thống Quản lý Gia phả');

        $mail->addAddress($userData['Email'], $userData['TenNguoiDung']);
        $mail->isHTML(true);

        $subject = ($newStatus === 'Đã Duyệt')
            ? "✅ TÀI KHOẢN CỦA BẠN ĐÃ ĐƯỢC DUYỆT"
            : "❌ TÀI KHOẢN CỦA BẠN ĐÃ BỊ TỪ CHỐI";

        $statusColor = ($newStatus === 'Đã Duyệt') ? '#4CAF50' : '#F44336';
        $statusText  = ($newStatus === 'Đã Duyệt') ? 'Tài khoản đã được kích hoạt' : 'Tài khoản bị từ chối';

        $mail->Subject = $subject;
        $mail->Body = "
        <html>
        <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
            <h2>Xin chào " . htmlspecialchars($userData['TenNguoiDung']) . ",</h2>
            <h3 style='color: white; background-color: {$statusColor}; padding: 10px; border-radius: 5px;'>
                {$statusText}
            </h3>
            <p>Cảm ơn bạn đã đăng ký tài khoản. Trân trọng,<br>Ban Quản lý Hệ thống.</p>
        </body>
        </html>";
        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Lỗi gửi email: {$mail->ErrorInfo}");
        return false;
    }
}

// Kết nối CSDL
$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);
if ($conn->connect_error) exit_with_error("Kết nối CSDL thất bại: " . $conn->connect_error);
$conn->set_charset("utf8mb4");

// Xử lý POST
$input = json_decode(file_get_contents("php://input"), true);
if (!$input || !isset($input['id']) || !isset($input['status'])) {
    exit_with_error("Dữ liệu không hợp lệ (Thiếu ID hoặc Status).", $conn);
}

$userId = (int)$input['id'];
$newStatus = trim($input['status']);

if (!in_array($newStatus, ['Đã Duyệt', 'Từ Chối'])) {
    exit_with_error("Trạng thái không hợp lệ.", $conn);
}

// Cập nhật trạng thái chỉ cho tài khoản đang "Chờ Duyệt"
$stmt = $conn->prepare("UPDATE nguoi_dung SET TrangThai = ? WHERE IDNguoiDung = ? AND TrangThai = 'Chờ Duyệt'");
if (!$stmt) exit_with_error("Lỗi chuẩn bị truy vấn: " . $conn->error, $conn);

$stmt->bind_param("si", $newStatus, $userId);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        $action = ($newStatus === 'Đã Duyệt') ? 'duyệt' : 'từ chối';
        $response_message = "Đã $action tài khoản thành công!";

        // Gửi email thông báo
        $userData = getUserData($conn, $userId);
        if ($userData && !empty($userData['Email'])) {
            $mail_result = sendUserStatusNotification($userData, $newStatus, $SMTP_USER, $SMTP_PASS);
            $response_message .= $mail_result
                ? " (Email thông báo đã gửi đến: {$userData['Email']})."
                : " (Lỗi gửi email. Kiểm tra log PHP).";
        }

        $stmt->close();
        if (ob_get_length()) ob_clean();
        echo json_encode(["success" => true, "message" => $response_message], JSON_UNESCAPED_UNICODE);
    } else {
        exit_with_error("Tài khoản không tồn tại hoặc đã được xử lý trước đó.", $conn, $stmt);
    }
} else {
    exit_with_error("Lỗi khi cập nhật trạng thái: " . $stmt->error, $conn, $stmt);
}

$conn->close();
if (ob_get_length()) ob_end_flush();
?>
