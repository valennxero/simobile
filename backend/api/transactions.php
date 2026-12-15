<?php
// Endpoint transaksi - mengembalikan JSON BERSARANG:
// setiap transaksi berisi objek "customer" dan array "items".
//   GET  transactions.php          -> semua transaksi (terbaru dulu)
//   GET  transactions.php?id=1     -> satu transaksi
//   POST transactions.php          -> simpan transaksi baru (checkout)
require __DIR__ . '/config.php';

function toIso(string $dbDate): string
{
    // kolom trx_date disimpan dalam UTC
    return (new DateTime($dbDate, new DateTimeZone('UTC')))->format('Y-m-d\TH:i:s.000\Z');
}

// Ambil transaksi beserta item-itemnya, lalu susun menjadi struktur bersarang
function loadTransactions(PDO $pdo, ?int $id = null): array
{
    $sql = 'SELECT id, trx_date, customer_name, customer_phone, total FROM transactions'
        . ($id !== null ? ' WHERE id = ?' : '') . ' ORDER BY id DESC';
    $st = $pdo->prepare($sql);
    $st->execute($id !== null ? [$id] : []);
    $rows = $st->fetchAll();
    if (!$rows) {
        return [];
    }

    $ids = array_column($rows, 'id');
    $in = implode(',', array_fill(0, count($ids), '?'));
    $st = $pdo->prepare(
        "SELECT transaction_id, product_id, product_name, qty, price
         FROM transaction_items WHERE transaction_id IN ($in) ORDER BY id"
    );
    $st->execute($ids);

    $itemsByTrx = [];
    foreach ($st->fetchAll() as $it) {
        $itemsByTrx[(int) $it['transaction_id']][] = [
            'productId'   => (int) $it['product_id'],
            'productName' => $it['product_name'],
            'qty'         => (int) $it['qty'],
            'price'       => (int) $it['price'],
        ];
    }

    return array_map(function (array $r) use ($itemsByTrx) {
        return [
            'id'       => (int) $r['id'],
            'date'     => toIso($r['trx_date']),
            'customer' => ['name' => $r['customer_name'], 'phone' => $r['customer_phone']],
            'items'    => $itemsByTrx[(int) $r['id']] ?? [],
            'total'    => (int) $r['total'],
        ];
    }, $rows);
}

function createTransaction(PDO $pdo, array $d): array
{
    $customerIn = is_array($d['customer'] ?? null) ? $d['customer'] : [];
    $customerName = trim((string) ($customerIn['name'] ?? '')) ?: 'Pelanggan Umum';
    $customerPhone = trim((string) ($customerIn['phone'] ?? ''));

    $itemsIn = $d['items'] ?? null;
    if (!is_array($itemsIn) || count($itemsIn) === 0) {
        fail(422, 'Transaksi harus berisi minimal satu item.');
    }

    try {
        $date = new DateTime((string) ($d['date'] ?? 'now'));
    } catch (Exception $e) {
        $date = new DateTime('now');
    }
    $date->setTimezone(new DateTimeZone('UTC'));

    $pdo->beginTransaction();
    try {
        $lines = [];
        $total = 0;
        foreach ($itemsIn as $it) {
            $pid = (int) ($it['productId'] ?? 0);
            $qty = (int) ($it['qty'] ?? 0);
            if ($pid <= 0 || $qty <= 0) {
                fail(422, 'Data item transaksi tidak valid.');
            }
            // Kunci baris produk agar stok tidak bentrok dengan kasir cabang lain
            $st = $pdo->prepare('SELECT name, sell_price, stock FROM products WHERE id = ? FOR UPDATE');
            $st->execute([$pid]);
            $p = $st->fetch();
            if (!$p) {
                fail(422, "Produk #$pid sudah tidak ada.");
            }
            if ((int) $p['stock'] < $qty) {
                fail(409, 'Stok "' . $p['name'] . '" tidak cukup (sisa ' . (int) $p['stock'] . ').');
            }
            // Nama dan harga diambil dari server, bukan dari kiriman klien
            $price = (int) $p['sell_price'];
            $lines[] = [$pid, $p['name'], $qty, $price];
            $total += $qty * $price;
        }

        $st = $pdo->prepare(
            'INSERT INTO transactions (trx_date, customer_name, customer_phone, total) VALUES (?, ?, ?, ?)'
        );
        $st->execute([$date->format('Y-m-d H:i:s'), $customerName, $customerPhone, $total]);
        $trxId = (int) $pdo->lastInsertId();

        $insItem = $pdo->prepare(
            'INSERT INTO transaction_items (transaction_id, product_id, product_name, qty, price) VALUES (?, ?, ?, ?, ?)'
        );
        $updStock = $pdo->prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
        foreach ($lines as [$pid, $name, $qty, $price]) {
            $insItem->execute([$trxId, $pid, $name, $qty, $price]);
            $updStock->execute([$qty, $pid]);
        }

        $pdo->commit();
        return loadTransactions($pdo, $trxId)[0];
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

$pdo = db();

switch (httpMethod()) {
    case 'GET':
        if (isset($_GET['id'])) {
            $list = loadTransactions($pdo, requireId());
            if (!$list) {
                fail(404, 'Transaksi tidak ditemukan.');
            }
            out($list[0]);
        }
        out(loadTransactions($pdo));

    case 'POST':
        out(createTransaction($pdo, jsonBody()), 201);

    default:
        fail(405, 'Metode tidak didukung.');
}
