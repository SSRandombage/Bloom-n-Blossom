<?php
/**
 * Admin Products CRUD API Endpoint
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
        $stmt = $pdo->query("SELECT * FROM products ORDER BY id DESC");
        $products = $stmt->fetchAll();
        echo json_encode([
            'status' => 'success',
            'data' => $products
        ]);
    } catch (Exception $e) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to fetch products: ' . $e->getMessage()]);
    }
    exit;
}

if ($method === 'POST') {
    $action = $data['action'] ?? $_POST['action'] ?? '';

    if ($action === 'create') {
        $name = trim($data['name'] ?? '');
        $category = trim($data['category'] ?? '');
        $price = floatval($data['price'] ?? 0);
        $description = trim($data['description'] ?? '');
        $stock = intval($data['stock_quantity'] ?? 50);
        $featured = !empty($data['is_featured']) ? 1 : 0;
        $imageUrl = trim($data['image_url'] ?? 'assets/blossom-blush.png');

        if (empty($name) || empty($category) || $price <= 0) {
            echo json_encode(['status' => 'error', 'message' => 'Product name, category, and a valid price are required.']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("INSERT INTO products (name, category, price, image_url, description, stock_quantity, is_featured) VALUES (:name, :category, :price, :image_url, :description, :stock, :featured)");
            $stmt->execute([
                'name' => $name,
                'category' => $category,
                'price' => $price,
                'image_url' => $imageUrl,
                'description' => $description,
                'stock' => $stock,
                'featured' => $featured
            ]);
            echo json_encode(['status' => 'success', 'message' => 'Product added successfully!']);
        } catch (Exception $e) {
            echo json_encode(['status' => 'error', 'message' => 'Failed to add product: ' . $e->getMessage()]);
        }
        exit;
    }

    if ($action === 'update') {
        $id = intval($data['id'] ?? 0);
        $name = trim($data['name'] ?? '');
        $category = trim($data['category'] ?? '');
        $price = floatval($data['price'] ?? 0);
        $description = trim($data['description'] ?? '');
        $stock = intval($data['stock_quantity'] ?? 50);
        $featured = !empty($data['is_featured']) ? 1 : 0;
        $imageUrl = trim($data['image_url'] ?? '');

        if ($id <= 0 || empty($name) || empty($category) || $price <= 0) {
            echo json_encode(['status' => 'error', 'message' => 'Valid product ID, name, category, and price are required.']);
            exit;
        }

        try {
            if (!empty($imageUrl)) {
                $stmt = $pdo->prepare("UPDATE products SET name = :name, category = :category, price = :price, image_url = :image_url, description = :description, stock_quantity = :stock, is_featured = :featured WHERE id = :id");
                $stmt->execute([
                    'name' => $name,
                    'category' => $category,
                    'price' => $price,
                    'image_url' => $imageUrl,
                    'description' => $description,
                    'stock' => $stock,
                    'featured' => $featured,
                    'id' => $id
                ]);
            } else {
                $stmt = $pdo->prepare("UPDATE products SET name = :name, category = :category, price = :price, description = :description, stock_quantity = :stock, is_featured = :featured WHERE id = :id");
                $stmt->execute([
                    'name' => $name,
                    'category' => $category,
                    'price' => $price,
                    'description' => $description,
                    'stock' => $stock,
                    'featured' => $featured,
                    'id' => $id
                ]);
            }
            echo json_encode(['status' => 'success', 'message' => 'Product updated successfully!']);
        } catch (Exception $e) {
            echo json_encode(['status' => 'error', 'message' => 'Failed to update product: ' . $e->getMessage()]);
        }
        exit;
    }

    if ($action === 'delete') {
        $id = intval($data['id'] ?? 0);

        if ($id <= 0) {
            echo json_encode(['status' => 'error', 'message' => 'Valid product ID is required for deletion.']);
            exit;
        }

        try {
            // Check if there are order items referencing this product
            $stmt = $pdo->prepare("SELECT COUNT(*) AS count FROM order_items WHERE product_id = :id");
            $stmt->execute(['id' => $id]);
            if (intval($stmt->fetch()['count']) > 0) {
                echo json_encode(['status' => 'error', 'message' => 'Cannot delete product because it has been ordered in existing checkout history.']);
                exit;
            }

            $stmt = $pdo->prepare("DELETE FROM products WHERE id = :id");
            $stmt->execute(['id' => $id]);
            echo json_encode(['status' => 'success', 'message' => 'Product deleted successfully!']);
        } catch (Exception $e) {
            echo json_encode(['status' => 'error', 'message' => 'Failed to delete product: ' . $e->getMessage()]);
        }
        exit;
    }
}

echo json_encode(['status' => 'error', 'message' => 'Unsupported request method.']);
