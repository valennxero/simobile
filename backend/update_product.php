<?php
// POST update_product.php  (id, name, category, buy_price, sell_price, stock, image_url) -> ubah produk
require 'koneksi.php';

$id = (int)($_POST['id'] ?? 0);
list($name, $category, $buy, $sell, $stock, $image) = read_product_input();

$cek = $conn->prepare("SELECT id FROM products WHERE id=?");
$cek->bind_param("i", $id);
$cek->execute();
if (!$cek->get_result()->fetch_assoc()) {
    respond_error("Produk tidak ditemukan.", 404);
}

$stmt = $conn->prepare("UPDATE products SET name=?, category=?, buy_price=?, sell_price=?, stock=?, image_url=? WHERE id=?");
$stmt->bind_param("ssiiisi", $name, $category, $buy, $sell, $stock, $image, $id);

if ($stmt->execute()) {
    respond(["result" => "success"]);
}
respond_error("Gagal update data", 500);
