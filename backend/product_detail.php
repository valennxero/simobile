<?php
// GET product_detail.php?id=5 -> satu produk
require 'koneksi.php';

$id = (int)($_GET['id'] ?? 0);
$stmt = $conn->prepare("SELECT * FROM products WHERE id=?");
$stmt->bind_param("i", $id);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();

if ($row) {
    respond(map_product($row));
}
respond_error("Produk tidak ditemukan.", 404);
