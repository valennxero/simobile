<?php
// POST delete_product.php  (id) -> hapus produk
require 'koneksi.php';

$id = (int)($_POST['id'] ?? 0);

$stmt = $conn->prepare("DELETE FROM products WHERE id=?");
$stmt->bind_param("i", $id);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    respond(["result" => "success"]);
}
respond_error("Produk tidak ditemukan.", 404);
