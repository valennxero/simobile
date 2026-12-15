<?php
// POST new_transaction.php  (customer_name, customer_phone, items) -> simpan transaksi (checkout)
// "items" dikirim sebagai string JSON: [{"productId":1,"qty":2}, ...]
// Transaksi, item, dan pengurangan stok disimpan dalam SATU transaksi database:
// jika ada satu produk yang stoknya kurang, semuanya dibatalkan.
require 'koneksi.php';

$customerName  = trim($_POST['customer_name'] ?? '');
if ($customerName === '') {
    $customerName = 'Pelanggan Umum';
}
$customerPhone = trim($_POST['customer_phone'] ?? '');
$items = json_decode($_POST['items'] ?? '', true);

if (!is_array($items) || count($items) === 0) {
    respond_error("Transaksi harus berisi minimal satu item.", 422);
}

$conn->begin_transaction();

$lines = [];
$total = 0;
foreach ($items as $it) {
    $pid = (int)($it['productId'] ?? 0);
    $qty = (int)($it['qty'] ?? 0);
    if ($pid <= 0 || $qty <= 0) {
        $conn->rollback();
        respond_error("Data item transaksi tidak valid.", 422);
    }

    // Kunci baris produk agar stok tidak bentrok dengan kasir cabang lain
    $stmt = $conn->prepare("SELECT name, sell_price, stock FROM products WHERE id=? FOR UPDATE");
    $stmt->bind_param("i", $pid);
    $stmt->execute();
    $p = $stmt->get_result()->fetch_assoc();
    if (!$p) {
        $conn->rollback();
        respond_error("Produk #$pid sudah tidak ada.", 422);
    }
    if ((int)$p['stock'] < $qty) {
        $conn->rollback();
        respond_error('Stok "' . $p['name'] . '" tidak cukup (sisa ' . (int)$p['stock'] . ').', 409);
    }

    // Nama dan harga selalu diambil dari server, bukan dari kiriman aplikasi
    $price = (int)$p['sell_price'];
    $lines[] = [$pid, $p['name'], $qty, $price];
    $total += $qty * $price;
}

$now = gmdate('Y-m-d H:i:s'); // disimpan dalam UTC
$stmt = $conn->prepare("INSERT INTO transactions (trx_date, customer_name, customer_phone, total) VALUES (?, ?, ?, ?)");
$stmt->bind_param("sssi", $now, $customerName, $customerPhone, $total);
if (!$stmt->execute()) {
    $conn->rollback();
    respond_error("Gagal simpan transaksi", 500);
}
$trxId = $conn->insert_id;

$insItem  = $conn->prepare("INSERT INTO transaction_items (transaction_id, product_id, product_name, qty, price) VALUES (?, ?, ?, ?, ?)");
$updStock = $conn->prepare("UPDATE products SET stock = stock - ? WHERE id=?");
foreach ($lines as $l) {
    list($pid, $name, $qty, $price) = $l;
    $insItem->bind_param("iisii", $trxId, $pid, $name, $qty, $price);
    $updStock->bind_param("ii", $qty, $pid);
    if (!$insItem->execute() || !$updStock->execute()) {
        $conn->rollback();
        respond_error("Gagal simpan item transaksi", 500);
    }
}

$conn->commit();
respond(["result" => "success", "id" => $trxId]);
