<?php
/**
 * User Session Check Endpoint
 */
session_start();
header('Content-Type: application/json');

if (isset($_SESSION['user_id'])) {
    echo json_encode([
        'logged_in' => true,
        'user' => [
            'id' => $_SESSION['user_id'],
            'fullName' => $_SESSION['full_name'],
            'email' => $_SESSION['email'],
            'phone' => $_SESSION['phone'],
            'role' => $_SESSION['role'] ?? 'customer'
        ]
    ]);
} else {
    echo json_encode([
        'logged_in' => false
    ]);
}
