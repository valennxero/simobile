<?php
// Fungsi bantu untuk membaca transaksi dan menyusunnya menjadi JSON BERSARANG:
// setiap transaksi berisi objek "customer" dan array "items".
require_once 'koneksi.php';

function to_iso($dbDate)
{
    // kolom trx_date disimpan dalam UTC
    return (new DateTime($dbDate, new DateTimeZone('UTC')))->format('Y-m-d\TH:i:s.000\Z');
}

function load_transactions($conn, $id = null)
{
    if ($id !== null) {
        $stmt = $conn->prepare("SELECT id, trx_date, customer_name, customer_phone, total FROM transactions WHERE id=?");
        $stmt->bind_param("i", $id);
    } else {
        $stmt = $conn->prepare("SELECT id, trx_date, customer_name, customer_phone, total FROM transactions ORDER BY id DESC");
    }
    $stmt->execute();
    $trxs = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    if (!$trxs) {
        return [];
    }

    // Ambil semua item untuk transaksi-transaksi tersebut, kelompokkan per transaksi
    $ids = implode(',', array_map('intval', array_column($trxs, 'id')));
    $res = $conn->query("SELECT transaction_id, product_id, product_name, qty, price FROM transaction_items WHERE transaction_id IN ($ids) ORDER BY id");
    $itemsByTrx = [];
    while ($it = $res->fetch_assoc()) {
        $itemsByTrx[(int)$it['transaction_id']][] = [
            "productId"   => (int)$it['product_id'],
            "productName" => $it['product_name'],
            "qty"         => (int)$it['qty'],
            "price"       => (int)$it['price'],
        ];
    }

    $out = [];
    foreach ($trxs as $t) {
        $out[] = [
            "id"       => (int)$t['id'],
            "date"     => to_iso($t['trx_date']),
            "customer" => ["name" => $t['customer_name'], "phone" => $t['customer_phone']],
            "items"    => $itemsByTrx[(int)$t['id']] ?? [],
            "total"    => (int)$t['total'],
        ];
    }
    return $out;
}
