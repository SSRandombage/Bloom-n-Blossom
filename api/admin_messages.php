<?php
/**
 * Admin Contact Messages API Endpoint
 */
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['role']) || $_SESSION['role'] !== 'admin') {
    header('HTTP/1.1 403 Forbidden');
    echo json_encode(['status' => 'error', 'message' => 'Access denied. Administrator privileges required.']);
    exit;
}

require_once 'db.php';

try {
    $stmt = $pdo->query("SELECT * FROM contact_messages ORDER BY id DESC");
    $messages = $stmt->fetchAll();
    echo json_encode([
        'status' => 'success',
        'data' => $messages
    ]);
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to fetch messages: ' . $e->getMessage()
    ]);
}
