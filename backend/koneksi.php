<?php
// Koneksi database + fungsi bantu yang dipakai semua endpoint (di-require di tiap file).
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");
error_reporting(E_ERROR | E_PARSE);
mysqli_report(MYSQLI_REPORT_OFF); // error dicek manual lewat $conn->connect_error / $stmt->error

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Jawab dalam bentuk JSON lalu berhenti
function respond($data, $code = 200)
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// Format error sama seperti endpoint praktikum: {"result":"error","message":"..."}
function respond_error($message, $code = 400)
{
    respond(["result" => "error", "message" => $message], $code);
}

// Sama dengan baris koneksi di new_pasta.php
$conn = new mysqli("localhost", "hybrid_160424066", "ubaya", "hybrid_160424066");
if ($conn->connect_error) {
    respond_error("Koneksi gagal", 500);
}
$conn->set_charset("utf8mb4");

// Baris tabel products -> objek JSON sesuai interface Product di Angular
function map_product($r)
{
    return [
        "id"        => (int)$r['id'],
        "name"      => $r['name'],
        "category"  => $r['category'],
        "buyPrice"  => (int)$r['buy_price'],
        "sellPrice" => (int)$r['sell_price'],
        "stock"     => (int)$r['stock'],
        "imageUrl"  => $r['image_url'] ?? '',
    ];
}

// Membaca dan memvalidasi input produk dari $_POST (dipakai new_product.php dan update_product.php)
function read_product_input()
{
    $name     = trim($_POST['name'] ?? '');
    $category = trim($_POST['category'] ?? '');
    $image    = trim($_POST['image_url'] ?? '');
    if ($name === '' || $category === '') {
        respond_error("Nama dan kategori produk wajib diisi.", 422);
    }
    foreach (['buy_price' => 'Harga beli', 'sell_price' => 'Harga jual', 'stock' => 'Stok'] as $key => $label) {
        if (!isset($_POST[$key]) || !is_numeric($_POST[$key]) || $_POST[$key] < 0) {
            respond_error("$label harus berupa angka 0 atau lebih.", 422);
        }
    }
    if (strlen($image) > 500) {
        respond_error("URL gambar terlalu panjang (maksimal 500 karakter).", 422);
    }
    return [$name, $category, (int)$_POST['buy_price'], (int)$_POST['sell_price'], (int)$_POST['stock'], $image];
}
