<?php
/**
 * Contact Submission Logger Endpoint
 */
header('Content-Type: application/json');
require_once 'db.php';

// Retrieve POST request variables
$data = json_decode(file_get_contents('php://input'), true);

$fullName = trim($data['fullName'] ?? $_POST['fullName'] ?? '');
$email = trim($data['email'] ?? $_POST['email'] ?? '');
$inquiryType = trim($data['inquiryType'] ?? $_POST['inquiryType'] ?? '');
$message = trim($data['message'] ?? $_POST['message'] ?? '');

if (empty($fullName) || empty($email) || empty($inquiryType) || empty($message)) {
    echo json_encode([
        'status' => 'error',
        'message' => 'All fields are required.'
    ]);
    exit;
}

try {
    // Log message into contact_messages
    $stmt = $pdo->prepare("INSERT INTO contact_messages (full_name, email, inquiry_type, message) VALUES (:full_name, :email, :inquiry_type, :message)");
    $stmt->execute([
        'full_name' => $fullName,
        'email' => $email,
        'inquiry_type' => $inquiryType,
        'message' => $message
    ]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Message logged successfully!'
    ]);

} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to save message: ' . $e->getMessage()
    ]);
}
