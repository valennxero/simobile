<?php
// GET products.php -> daftar semua produk
require 'koneksi.php';

$res = $conn->query("SELECT * FROM products ORDER BY id");
if (!$res) {
    respond_error("Gagal membaca data produk", 500);
}
$arr = [];
while ($row = $res->fetch_assoc()) {
    $arr[] = map_product($row);
}
respond($arr);
