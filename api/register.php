<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once '../db_connect.php';
require_once("../PHPMailer-master/src/PHPMailer.php");
require_once("../PHPMailer-master/src/SMTP.php");
require_once("../PHPMailer-master/src/Exception.php");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Thông tin SMTP
$SMTP_USER = 'ad.mjn140224@gmail.com';
$SMTP_PASS = 'ixvumexurvkijebm';
$ADMIN_EMAIL = 'hoangviet07501@gmail.com'; 

// Hàm gửi email thông báo Admin
function sendAdminNotification($username, $email, $smtpUser, $smtpPass, $adminEmail) {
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
        $mail->setFrom($smtpUser, 'Hệ thống Quản lý Tài khoản');
        $mail->addAddress($adminEmail, 'Quản trị viên');

        $mail->isHTML(true);
        $mail->Subject = '🔔 THÔNG BÁO: Tài khoản mới chờ phê duyệt';
        $mail->Body = "
            <html>
            <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
                <h2>Tài khoản mới đăng ký đang chờ bạn phê duyệt!</h2>
                <p>Thông tin người dùng:</p>
                <table border='0' cellspacing='0' cellpadding='5' style='width: 100%; max-width: 400px; border: 1px solid #ddd;'>
                    <tr><td><strong>Tên người dùng:</strong></td><td>" . htmlspecialchars($username) . "</td></tr>
                    <tr><td><strong>Email đăng ký:</strong></td><td>" . htmlspecialchars($email) . "</td></tr>
                    <tr><td><strong>Trạng thái:</strong></td><td>Chờ Duyệt</td></tr>
                </table>
                <p>Vui lòng đăng nhập trang quản trị để xem xét và phê duyệt tài khoản.</p>
            </body>
            </html>
        ";
        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Lỗi gửi email thông báo Admin: {$mail->ErrorInfo}");
        return false;
    }
}

// Kết nối DB
$conn = new mysqli(DB_SERVER, DB_USERNAME, DB_PASSWORD, DB_NAME, 3307);
if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Kết nối CSDL thất bại: " . $conn->connect_error]);
    exit;
}
$conn->set_charset("utf8mb4");

// Nhận dữ liệu JSON
$input = json_decode(file_get_contents("php://input"), true);
if (!$input) {
    echo json_encode(["success" => false, "message" => "Dữ liệu không hợp lệ!"]);
    $conn->close();
    exit;
}

$username = trim($input["username"] ?? "");
$email    = trim($input["email"] ?? "");
$password = trim($input["password"] ?? "");
$role     = trim($input["role"] ?? "Thành viên");
$defaultStatus = 'Chờ Duyệt';

// Kiểm tra dữ liệu bắt buộc
if ($username === "" || $email === "" || $password === "") {
    echo json_encode(["success" => false, "message" => "Vui lòng nhập đầy đủ thông tin!"]);
    $conn->close();
    exit;
}

// Kiểm tra trùng lặp username/email
$checkQuery = $conn->prepare("SELECT IDNguoiDung FROM nguoi_dung WHERE Email = ? OR TenNguoiDung = ?");
$checkQuery->bind_param("ss", $email, $username);
$checkQuery->execute();
$result = $checkQuery->get_result();
if ($result && $result->num_rows > 0) {
    echo json_encode(["success" => false, "message" => "Email hoặc tên người dùng đã tồn tại!"]);
    $checkQuery->close();
    $conn->close();
    exit;
}
$checkQuery->close();

// Hash mật khẩu
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

// Thêm user mới
$stmt = $conn->prepare("INSERT INTO nguoi_dung (TenNguoiDung, MatKhau, Email, VaiTro, TrangThai, NgayTao) VALUES (?, ?, ?, ?, ?, NOW())");
if (!$stmt) {
    echo json_encode(["success" => false, "message" => "Lỗi chuẩn bị truy vấn: " . $conn->error]);
    $conn->close();
    exit;
}
$stmt->bind_param("sssss", $username, $hashedPassword, $email, $role, $defaultStatus);

if ($stmt->execute()) {
    $response_message = "Đăng ký thành công! Vui lòng chờ quản trị viên phê duyệt tài khoản.";

    // Gửi thông báo cho Admin nếu đã cấu hình email
    if ($ADMIN_EMAIL != 'admin_email_cua_ban@example.com') {
        $mail_result = sendAdminNotification($username, $email, $SMTP_USER, $SMTP_PASS, $ADMIN_EMAIL);
        if (!$mail_result) {
            $response_message .= " (LƯU Ý: Lỗi gửi email thông báo Admin, kiểm tra log PHP).";
        }
    }

    echo json_encode(["success" => true, "message" => $response_message], JSON_UNESCAPED_UNICODE);
} else {
    echo json_encode(["success" => false, "message" => "Lỗi lưu dữ liệu: " . $conn->error], JSON_UNESCAPED_UNICODE);
}

$stmt->close();
$conn->close();
?>
