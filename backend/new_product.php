<?php
// POST new_product.php  (name, category, buy_price, sell_price, stock, image_url) -> tambah produk
require 'koneksi.php';

list($name, $category, $buy, $sell, $stock, $image) = read_product_input();

$stmt = $conn->prepare("INSERT INTO products (name, category, buy_price, sell_price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)");
$stmt->bind_param("ssiiis", $name, $category, $buy, $sell, $stock, $image);

if ($stmt->execute()) {
    respond(["result" => "success", "id" => $conn->insert_id]);
}
respond_error("Gagal simpan data: " . $stmt->error, 500);
