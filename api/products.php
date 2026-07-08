<?php
/**
 * Products API Endpoint
 */
header('Content-Type: application/json');
require_once 'db.php';

try {
    $category = $_GET['category'] ?? 'all';

    if ($category !== 'all') {
        $stmt = $pdo->prepare("SELECT * FROM products WHERE category = :category ORDER BY id ASC");
        $stmt->execute(['category' => $category]);
    } else {
        $stmt = $pdo->query("SELECT * FROM products ORDER BY id ASC");
    }

    $products = $stmt->fetchAll();
    echo json_encode([
        'status' => 'success',
        'data' => $products
    ]);

} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to fetch products: ' . $e->getMessage()
    ]);
}
