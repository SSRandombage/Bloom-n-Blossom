<?php
/**
 * Admin Orders API Endpoint
 */
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['role']) || $_SESSION['role'] !== 'admin') {
    header('HTTP/1.1 403 Forbidden');
    echo json_encode(['status' => 'error', 'message' => 'Access denied. Administrator privileges required.']);
    exit;
}

require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents('php://input'), true);

if ($method === 'GET') {
    try {
        // Fetch all orders
        $stmt = $pdo->query("SELECT * FROM orders ORDER BY id DESC");
        $orders = $stmt->fetchAll();

        // For each order, fetch its items
        $itemsStmt = $pdo->prepare("SELECT oi.quantity, oi.price, p.name AS product_name, p.image_url FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = :order_id");

        $fullOrders = [];
        foreach ($orders as $order) {
            $itemsStmt->execute(['order_id' => $order['id']]);
            $order['items'] = $itemsStmt->fetchAll();
            $fullOrders[] = $order;
        }

        echo json_encode([
            'status' => 'success',
            'data' => $fullOrders
        ]);
    } catch (Exception $e) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to fetch orders: ' . $e->getMessage()]);
    }
    exit;
}

if ($method === 'POST') {
    $action = $data['action'] ?? $_POST['action'] ?? '';

    if ($action === 'update_status') {
        $id = intval($data['id'] ?? 0);
        $status = trim($data['status'] ?? '');

        if ($id <= 0 || empty($status)) {
            echo json_encode(['status' => 'error', 'message' => 'Valid order ID and status are required.']);
            exit;
        }

        $allowedStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!in_array($status, $allowedStatuses)) {
            echo json_encode(['status' => 'error', 'message' => 'Invalid order status value. Allowed: ' . implode(', ', $allowedStatuses)]);
            exit;
        }

        try {
            $stmt = $pdo->prepare("UPDATE orders SET status = :status WHERE id = :id");
            $stmt->execute([
                'status' => $status,
                'id' => $id
            ]);
            echo json_encode(['status' => 'success', 'message' => 'Order status updated successfully!']);
        } catch (Exception $e) {
            echo json_encode(['status' => 'error', 'message' => 'Failed to update order status: ' . $e->getMessage()]);
        }
        exit;
    }
}

echo json_encode(['status' => 'error', 'message' => 'Unsupported request method.']);
