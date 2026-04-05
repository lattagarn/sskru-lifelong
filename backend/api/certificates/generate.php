<?php
// backend/api/certificates/generate.php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../vendor/autoload.php'; // Assuming you have TCPDF installed

use TCPDF;

$database = new Database();
$db = $database->getConnection();
$user = AuthMiddleware::authenticate();

if (!isset($_GET['enrollment_id'])) {
    http_response_code(400);
    die('Enrollment ID required');
}

// Get certificate data
$sql = "SELECT c.*, u.first_name, u.last_name, u.email,
        co.title_th as course_name, co.code as course_code,
        co.duration_hours, co.credit,
        e.completion_date
        FROM certificates c
        JOIN enrollments e ON c.enrollment_id = e.id
        JOIN users u ON e.user_id = u.id
        JOIN courses co ON e.course_id = co.id
        WHERE c.enrollment_id = ? AND e.user_id = ?";
$stmt = $db->prepare($sql);
$stmt->execute([$_GET['enrollment_id'], $user['id']]);

if ($stmt->rowCount() == 0) {
    http_response_code(404);
    die('Certificate not found');
}

$cert = $stmt->fetch(PDO::FETCH_ASSOC);

// Create new PDF document
$pdf = new TCPDF(PDF_PAGE_ORIENTATION, PDF_UNIT, PDF_PAGE_FORMAT, true, 'UTF-8', false);

// Set document information
$pdf->SetCreator('SSKRU Lifelong');
$pdf->SetAuthor('SSKRU Lifelong');
$pdf->SetTitle('Certificate of Completion');
$pdf->SetSubject('Course Completion Certificate');

// Remove default header/footer
$pdf->setPrintHeader(false);
$pdf->setPrintFooter(false);

// Add a page
$pdf->AddPage();

// Set background
$pdf->Image(__DIR__ . '/../../assets/certificate-bg.jpg', 0, 0, 210, 297, '', '', '', false, 300, '', false, false, 0);

// Set font
$pdf->SetFont('thsarabun', '', 16);

// Certificate content
$html = '
<style>
    .certificate {
        text-align: center;
        padding-top: 100px;
    }
    .title {
        font-size: 36pt;
        color: #FFB300;
        margin-bottom: 30px;
    }
    .subtitle {
        font-size: 20pt;
        color: #333;
        margin-bottom: 20px;
    }
    .name {
        font-size: 40pt;
        color: #000;
        font-weight: bold;
        margin: 40px 0;
    }
    .course {
        font-size: 28pt;
        color: #FFB300;
        font-weight: bold;
        margin: 20px 0;
    }
    .details {
        font-size: 16pt;
        color: #666;
        margin: 30px 0;
    }
    .footer {
        margin-top: 80px;
        font-size: 14pt;
    }
</style>

<div class="certificate">
    <div class="title">ประกาศนียบัตร</div>
    <div class="subtitle">มอบให้เพื่อแสดงว่า</div>
    <div class="name">' . $cert['first_name'] . ' ' . $cert['last_name'] . '</div>
    <div class="subtitle">ได้ผ่านการเรียนหลักสูตร</div>
    <div class="course">' . $cert['course_name'] . '</div>
    <div class="details">
        จำนวน ' . $cert['duration_hours'] . ' ชั่วโมง<br>
        หน่วยกิตที่ได้รับ ' . $cert['credit'] . ' หน่วยกิต
    </div>
    <div class="details">
        ออกให้ ณ วันที่ ' . date('d/m/', strtotime($cert['completion_date'])) . (date('Y', strtotime($cert['completion_date'])) + 543) . '
    </div>
    <div class="details">
        หมายเลขประกาศนียบัตร: ' . $cert['certificate_number'] . '
    </div>
    <div class="footer">
        <table style="width: 100%; margin-top: 50px;">
            <tr>
                <td style="text-align: center; width: 33%;">
                    _________________________<br>
                    (........................................................)<br>
                    ผู้อำนวยการสำนักวิชาการ
                </td>
                <td style="text-align: center; width: 33%;">
                    _________________________<br>
                    (........................................................)<br>
                    คณบดี
                </td>
                <td style="text-align: center; width: 33%;">
                    _________________________<br>
                    (........................................................)<br>
                    อธิการบดี
                </td>
            </tr>
        </table>
    </div>
</div>';

// Output the HTML content
$pdf->writeHTML($html, true, false, true, false, '');

// Close and output PDF document
$pdf->Output('certificate_' . $cert['certificate_number'] . '.pdf', 'I');
