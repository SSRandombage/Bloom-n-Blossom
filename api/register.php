<?php
/**
 * User Registration API Endpoint
 */
header('Content-Type: application/json');
require_once 'db.php';

// Retrieve POST request variables
$data = json_decode(file_get_contents('php://input'), true);

$fullName = trim($data['fullName'] ?? $_POST['fullName'] ?? '');
$email = trim($data['email'] ?? $_POST['email'] ?? '');
$phone = trim($data['phone'] ?? $_POST['phone'] ?? '');
$password = $data['password'] ?? $_POST['password'] ?? '';

if (empty($fullName) || empty($email) || empty($phone) || empty($password)) {
    echo json_encode([
        'status' => 'error',
        'message' => 'All fields are required.'
    ]);
    exit;
}

try {
    // Check if email already exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = :email");
    $stmt->execute(['email' => $email]);
    if ($stmt->fetch()) {
        echo json_encode([
            'status' => 'error',
            'message' => 'Email address is already registered.'
        ]);
        exit;
    }

    // Hash the password securely
    $passwordHash = password_hash($password, PASSWORD_BCRYPT);

    // Insert user
    $stmt = $pdo->prepare("INSERT INTO users (full_name, email, phone, password_hash) VALUES (:full_name, :email, :phone, :password_hash)");
    $stmt->execute([
        'full_name' => $fullName,
        'email' => $email,
        'phone' => $phone,
        'password_hash' => $passwordHash
    ]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Account created successfully!'
    ]);

} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Registration failed: ' . $e->getMessage()
    ]);
}
