<?php
ob_start();

header('Content-Type: application/json; charset=utf-8');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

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

// Lấy dữ liệu người gửi dựa trên ID đề xuất
function getProposerData($conn, $proposalId) {
    $stmt_id = $conn->prepare("SELECT IDNguoiDung, NoiDungDeXuat FROM de_xuat_sua_doi WHERE IDDeXuat = ?");
    if (!$stmt_id) return null;

    $stmt_id->bind_param("i", $proposalId);
    $stmt_id->execute();
    $result_id = $stmt_id->get_result();
    $proposalData = $result_id->fetch_assoc();
    $stmt_id->close();

    if (!$proposalData || empty($proposalData['IDNguoiDung'])) return null;

    $userId = $proposalData['IDNguoiDung'];
    $stmt_email = $conn->prepare("SELECT Email, TenNguoiDung FROM nguoi_dung WHERE IDNguoiDung = ?");
    if (!$stmt_email) return null;

    $stmt_email->bind_param("i", $userId);
    $stmt_email->execute();
    $result_email = $stmt_email->get_result();
    $userData = $result_email->fetch_assoc();
    $stmt_email->close();

    if (!$userData) return null;

    return array_merge($userData, ['NoiDungDeXuat' => $proposalData['NoiDungDeXuat']]);
}

// Gửi email thông báo trạng thái đề xuất
function sendProposalStatusNotification($proposerData, $newStatus, $smtpUser, $smtpPass) {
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

        $mail->addAddress($proposerData['Email'], $proposerData['TenNguoiDung']);
        $mail->isHTML(true);

        $subject = ($newStatus === 'Đã Duyệt')
            ? "✅ ĐỀ XUẤT CỦA BẠN ĐÃ ĐƯỢC DUYỆT"
            : "❌ ĐỀ XUẤT CỦA BẠN ĐÃ BỊ TỪ CHỐI";

        $mail->Subject = $subject . ': ' . htmlspecialchars($proposerData['NoiDungDeXuat']);
        $statusColor = ($newStatus === 'Đã Duyệt') ? '#4CAF50' : '#F44336';
        $statusText  = ($newStatus === 'Đã Duyệt') ? 'Đã được phê duyệt' : 'Đã bị từ chối';

        $mail->Body = "
        <html>
        <body style='font-family: Arial, sans-serif; line-height: 1.6;'>
            <h2>Xin chào " . htmlspecialchars($proposerData['TenNguoiDung']) . ",</h2>
            <p>Chúng tôi xin thông báo về trạng thái mới nhất của đề xuất bạn đã gửi:</p>
            <p><strong>Nội dung đề xuất:</strong> " . htmlspecialchars($proposerData['NoiDungDeXuat']) . "</p>
            <h3 style='color: white; background-color: {$statusColor}; padding: 10px; text-align: center; border-radius: 5px;'>
                Trạng thái: {$statusText}
            </h3>
            <p style='margin-top: 20px;'>
                Cảm ơn bạn đã đóng góp cho hệ thống.<br>Trân trọng,<br>Ban Quản lý Hệ thống.
            </p>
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
if ($conn->connect_error) exit_with_error("Kết nối CSDL thất bại: " . $conn->connect_error, $conn);
$conn->set_charset("utf8mb4");

// Xử lý POST
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $proposalId = (int)($data['id'] ?? 0);
    $newStatus  = trim($data['status'] ?? '');

    if ($proposalId <= 0 || !in_array($newStatus, ['Đã Duyệt', 'Từ Chối'])) {
        exit_with_error("Dữ liệu không hợp lệ hoặc trạng thái không được hỗ trợ.", $conn);
    }

    $stmt = $conn->prepare("UPDATE de_xuat_sua_doi SET TrangThai = ? WHERE IDDeXuat = ?");
    if (!$stmt) exit_with_error("Lỗi chuẩn bị câu lệnh SQL: " . $conn->error, $conn);

    $stmt->bind_param("si", $newStatus, $proposalId);

    if ($stmt->execute()) {
        $action = ($newStatus === 'Đã Duyệt') ? 'phê duyệt' : 'từ chối';
        $response_message = "Đề xuất ID {$proposalId} đã được {$action} thành công.";

        $proposerData = getProposerData($conn, $proposalId);
        if ($proposerData && !empty($proposerData['Email'])) {
            $mail_result = sendProposalStatusNotification($proposerData, $newStatus, $SMTP_USER, $SMTP_PASS);
            $response_message .= $mail_result
                ? " (Email thông báo đã gửi đến: {$proposerData['Email']})."
                : " (Lỗi khi gửi email. Kiểm tra log PHP).";
        } else {
            $response_message .= " (Không tìm thấy dữ liệu người gửi hoặc email không hợp lệ).";
        }

        $stmt->close();
        if (ob_get_length()) ob_clean();
        echo json_encode(["success" => true, "message" => $response_message], JSON_UNESCAPED_UNICODE);

    } else {
        exit_with_error("Lỗi khi cập nhật trạng thái đề xuất: " . $stmt->error, $conn, $stmt);
    }

} else {
    exit_with_error("Phương thức không hợp lệ.", $conn);
}

$conn->close();
if (ob_get_length()) ob_end_flush();
?>
