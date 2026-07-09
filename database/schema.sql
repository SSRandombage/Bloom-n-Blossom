-- Bloom & Blossom Database Schema Setup
-- Target Environment: MySQL / WampServer
CREATE DATABASE IF NOT EXISTS `Blossom Database`;
USE `Blossom Database`;

-- Drop existing tables if they exist to allow clean resets
DROP TABLE IF EXISTS `order_items`;
-- Bloom & Blossom Database Schema Setup
-- Target Environment: MySQL / WampServer
CREATE DATABASE IF NOT EXISTS `Blossom Database`;
USE `Blossom Database`;

-- Drop existing tables if they exist to allow clean resets
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `contact_messages`;
DROP TABLE IF EXISTS `subscribers`;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL UNIQUE,
    `phone` VARCHAR(20) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` VARCHAR(20) NOT NULL DEFAULT 'customer',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Products Table
CREATE TABLE IF NOT EXISTS `products` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `category` VARCHAR(50) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `image_url` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `stock_quantity` INT DEFAULT 50,
    `is_featured` BOOLEAN DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Orders Table
CREATE TABLE IF NOT EXISTS `orders` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NULL,
    `customer_name` VARCHAR(100) NOT NULL,
    `customer_email` VARCHAR(100) NOT NULL,
    `customer_phone` VARCHAR(20) NOT NULL,
    `subtotal` DECIMAL(10, 2) NOT NULL,
    `delivery_fee` DECIMAL(10, 2) NOT NULL,
    `discount` DECIMAL(10, 2) DEFAULT 0.00,
    `total_amount` DECIMAL(10, 2) NOT NULL,
    `status` VARCHAR(50) DEFAULT 'pending',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 4. Order Items Table
CREATE TABLE IF NOT EXISTS `order_items` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `order_id` INT NOT NULL,
    `product_id` INT NOT NULL,
    `quantity` INT NOT NULL DEFAULT 1,
    `price` DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. Contact Messages Table
CREATE TABLE IF NOT EXISTS `contact_messages` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `inquiry_type` VARCHAR(50) NOT NULL,
    `message` TEXT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- ==========================================
-- SEED DATA FOR CATALOG PRODUCTS
-- ==========================================

INSERT INTO `products` (`name`, `category`, `price`, `image_url`, `description`, `stock_quantity`, `is_featured`) VALUES
-- Roses (6 Items)
('Blossom Blush', 'roses', 2000.00, 'assets/blossom-blush.png', 'A delightful mix of soft pink roses and white carnations.', 45, TRUE),
('Velvet Rose', 'roses', 1500.00, 'assets/velvet-rose.png', 'Stunning red roses representing deep love and elegance.', 30, TRUE),
('Delicate Whispers', 'roses', 1100.00, 'assets/ex/delicate_whispers.png', 'A soft pastel pink rose bouquet wrapped in elegant lace paper.', 50, FALSE),
('Scarlet Sparkle', 'roses', 1200.00, 'assets/ex/boutique_velvet_peony.png', 'Bright scarlet roses with seasonal green foliage highlights.', 40, FALSE),
('Blush Embrace', 'roses', 1800.00, 'assets/ex/boutique_pastel_whisper.png', 'Gently opening light pink roses surrounded by baby\'s breath.', 35, FALSE),
('Crimson Classic', 'roses', 1800.00, 'assets/ex/product_roses.png', 'A classic selection of hand-picked crimson roses in a box.', 25, FALSE),

-- Sunflowers (4 Items)
('Sunflower Glow', 'sunflowers', 1400.00, 'assets/sunflower-glow.png', 'Vibrant sunflowers combined with delicate chamomile.', 40, TRUE),
('Golden Hour', 'sunflowers', 1600.00, 'assets/golden-hour.png', 'Warm golden sunflowers bundled with eucalyptus stems.', 35, FALSE),
('Summer Bright', 'sunflowers', 1200.00, 'assets/ex/hero_flowers.png', 'Cheerful summer sunflowers designed to bring warmth and smiles.', 50, FALSE),
('Solace Ray', 'sunflowers', 1000.00, 'assets/ex/gallery_white_flower.png', 'Minimalist single large sunflower with decorative wraps.', 60, FALSE),

-- Lilies (4 Items)
('White Serenity', 'lilies', 1700.00, 'assets/white-serenity.png', 'Elegant white lilies and orchids in a minimalist vase.', 30, TRUE),
('Stargazer Dreams', 'lilies', 1100.00, 'assets/ex/stargazer_dreams.png', 'Aromatic pink stargazer lilies designed in an display box.', 25, FALSE),
('Golden Lily', 'lilies', 1900.00, 'assets/ex/boutique_golden_tropics.png', 'Sun-yellow lilies paired with contrasting purple irises.', 40, FALSE),
('Pink Grace', 'lilies', 1600.00, 'assets/ex/boutique_morning_ethereal.png', 'Delicate oriental pink lilies wrapped in handmade paper.', 35, FALSE),

-- Tulips (Tulips - 4 Items)
('Royal Tulips', 'tulips', 1600.00, 'assets/royal-tulips.png', 'Fresh purple tulips expressing royalty and admiration.', 30, TRUE),
('Pink Pastels', 'tulips', 1800.00, 'assets/ex/boutique_petite_meadow.png', 'Soft pink Dutch tulips ideal for spring congratulations.', 35, FALSE),
('Yellow Sunshine', 'tulips', 1400.00, 'assets/ex/yellow_sunshine.png', 'Vibrant yellow tulips bundled in white parchment.', 45, FALSE),
('White Spring', 'tulips', 1500.00, 'assets/ex/boutique_ivory_serenity.png', 'Pure white tulips showcasing clarity and fresh beginnings.', 40, FALSE),

-- Additional items
('Meadow Whisper', 'lilies', 1100.00, 'assets/meadow-whisper.png', 'A charming rustic basket filled with vibrant field flowers.', 20, TRUE),
('Velvet Romance', 'roses', 1500.00, 'assets/velvet-romance.png', 'Our signature romance arrangement featuring large velvet red roses.', 15, TRUE);

-- ==========================================
-- SEED DATA FOR USERS (ADMIN & CUSTOMERS)
-- ==========================================
INSERT INTO `users` (`full_name`, `email`, `phone`, `password_hash`, `role`) VALUES
('Administrator', 'admin@gmail.com', '0771234567', '$2y$10$mzpw9VpHF20ItLKUIYiV1uXl9IfOtpgrkr6bYwNsYhwR4qe79Zj5C', 'admin');
