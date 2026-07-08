<?php
/**
 * Checkout Checkout API Endpoint
 */
session_start();
header('Content-Type: application/json');
require_once 'db.php';

// Retrieve POST request variables
$data = json_decode(file_get_contents('php://input'), true);

$customerName = trim($data['customerName'] ?? $_POST['customerName'] ?? '');
$customerEmail = trim($data['customerEmail'] ?? $_POST['customerEmail'] ?? '');
$customerPhone = trim($data['customerPhone'] ?? $_POST['customerPhone'] ?? '');
$subtotal = floatval($data['subtotal'] ?? $_POST['subtotal'] ?? 0);
$deliveryFee = floatval($data['deliveryFee'] ?? $_POST['deliveryFee'] ?? 0);
$discount = floatval($data['discount'] ?? $_POST['discount'] ?? 0);
$totalAmount = floatval($data['totalAmount'] ?? $_POST['totalAmount'] ?? 0);
$items = $data['items'] ?? []; // Array of { name: '...', qty: 2, price: 2900 } or similar

if (empty($customerName) || empty($customerEmail) || empty($customerPhone) || empty($items)) {
    echo json_encode([
        'status' => 'error',
        'message' => 'All checkout fields are required.'
    ]);
    exit;
}

try {
    $pdo->beginTransaction();

    // Determine user_id from session if logged in
    $userId = $_SESSION['user_id'] ?? null;

    // 1. Insert order record
    $stmt = $pdo->prepare("INSERT INTO orders (user_id, customer_name, customer_email, customer_phone, subtotal, delivery_fee, discount, total_amount, status) VALUES (:user_id, :customer_name, :customer_email, :customer_phone, :subtotal, :delivery_fee, :discount, :total_amount, 'pending')");
    $stmt->execute([
        'user_id' => $userId,
        'customer_name' => $customerName,
        'customer_email' => $customerEmail,
        'customer_phone' => $customerPhone,
        'subtotal' => $subtotal,
        'delivery_fee' => $deliveryFee,
        'discount' => $discount,
        'total_amount' => $totalAmount
    ]);

    $orderId = $pdo->lastInsertId();

    // 2. Loop through cart items and log order_items
    $productQuery = $pdo->prepare("SELECT id, price, stock_quantity FROM products WHERE name = :name");
    $insertItemQuery = $pdo->prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (:order_id, :product_id, :quantity, :price)");
    $updateStockQuery = $pdo->prepare("UPDATE products SET stock_quantity = stock_quantity - :quantity WHERE id = :id");

    foreach ($items as $item) {
        $itemName = $item['name'];
        $itemQty = intval($item['qty']);

        // Query product details from database
        $productQuery->execute(['name' => $itemName]);
        $product = $productQuery->fetch();

        if (!$product) {
            throw new Exception("Product '$itemName' not found in database.");
        }

        if ($product['stock_quantity'] < $itemQty) {
            throw new Exception("Insufficient stock for '$itemName'. Only " . $product['stock_quantity'] . " items left.");
        }

        $productId = $product['id'];
        $itemPrice = floatval($product['price']);

        // Insert item record
        $insertItemQuery->execute([
            'order_id' => $orderId,
            'product_id' => $productId,
            'quantity' => $itemQty,
            'price' => $itemPrice
        ]);

        // Decrement stock count
        $updateStockQuery->execute([
            'quantity' => $itemQty,
            'id' => $productId
        ]);
    }

    $pdo->commit();

    echo json_encode([
        'status' => 'success',
        'message' => 'Order placed successfully!',
        'orderId' => $orderId
    ]);

} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    echo json_encode([
        'status' => 'error',
        'message' => 'Checkout failed: ' . $e->getMessage()
    ]);
}
