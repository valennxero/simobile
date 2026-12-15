<?php
// GET transaction_detail.php?id=1 -> satu transaksi (JSON bersarang)
require 'lib_transactions.php';

$list = load_transactions($conn, (int)($_GET['id'] ?? 0));
if (!$list) {
    respond_error("Transaksi tidak ditemukan.", 404);
}
respond($list[0]);
