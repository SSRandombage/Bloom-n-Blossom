<?php
/**
 * Admin Stats API Endpoint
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
    // 1. Total Revenue (sum of total_amount for non-cancelled orders)
    $stmt = $pdo->query("SELECT SUM(total_amount) AS revenue FROM orders WHERE status != 'cancelled'");
    $revenue = floatval($stmt->fetch()['revenue'] ?? 0);

    // 2. Total Orders
    $stmt = $pdo->query("SELECT COUNT(*) AS total_orders FROM orders");
    $totalOrders = intval($stmt->fetch()['total_orders'] ?? 0);

    // 3. Total Products
    $stmt = $pdo->query("SELECT COUNT(*) AS total_products FROM products");
    $totalProducts = intval($stmt->fetch()['total_products'] ?? 0);

    // 4. Total Messages
    $stmt = $pdo->query("SELECT COUNT(*) AS total_messages FROM contact_messages");
    $totalMessages = intval($stmt->fetch()['total_messages'] ?? 0);

    echo json_encode([
        'status' => 'success',
        'data' => [
            'revenue' => $revenue,
            'total_orders' => $totalOrders,
            'total_products' => $totalProducts,
            'total_messages' => $totalMessages
        ]
    ]);

} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to fetch admin stats: ' . $e->getMessage()
    ]);
}
