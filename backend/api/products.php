<?php
// Endpoint produk
//   GET    products.php            -> daftar semua produk
//   GET    products.php?id=5       -> satu produk
//   POST   products.php            -> tambah produk (body JSON)
//   POST   products.php?id=5&_method=PUT     -> ubah produk
//   POST   products.php?id=5&_method=DELETE  -> hapus produk
require __DIR__ . '/config.php';

function mapProduct(array $r): array
{
    return [
        'id'        => (int) $r['id'],
        'name'      => $r['name'],
        'category'  => $r['category'],
        'buyPrice'  => (int) $r['buy_price'],
        'sellPrice' => (int) $r['sell_price'],
        'stock'     => (int) $r['stock'],
        'imageUrl'  => $r['image_url'] ?? '',
    ];
}

// Validasi input produk (dipakai oleh tambah dan ubah)
function readProductInput(array $d): array
{
    $name = trim((string) ($d['name'] ?? ''));
    $category = trim((string) ($d['category'] ?? ''));
    if ($name === '' || $category === '') {
        fail(422, 'Nama dan kategori produk wajib diisi.');
    }
    foreach (['buyPrice' => 'Harga beli', 'sellPrice' => 'Harga jual', 'stock' => 'Stok'] as $key => $label) {
        if (!isset($d[$key]) || !is_numeric($d[$key]) || $d[$key] < 0) {
            fail(422, "$label harus berupa angka 0 atau lebih.");
        }
    }
    $image = (string) ($d['imageUrl'] ?? '');
    if (strlen($image) > 4000000) {
        fail(422, 'Ukuran gambar terlalu besar.');
    }
    return [$name, $category, (int) $d['buyPrice'], (int) $d['sellPrice'], (int) $d['stock'], $image];
}

function findProduct(PDO $pdo, int $id): array
{
    $st = $pdo->prepare('SELECT * FROM products WHERE id = ?');
    $st->execute([$id]);
    $row = $st->fetch();
    if (!$row) {
        fail(404, 'Produk tidak ditemukan.');
    }
    return mapProduct($row);
}

$pdo = db();

switch (httpMethod()) {
    case 'GET':
        if (isset($_GET['id'])) {
            out(findProduct($pdo, requireId()));
        }
        $rows = $pdo->query('SELECT * FROM products ORDER BY id')->fetchAll();
        out(array_map('mapProduct', $rows));

    case 'POST':
        [$name, $category, $buy, $sell, $stock, $image] = readProductInput(jsonBody());
        $st = $pdo->prepare(
            'INSERT INTO products (name, category, buy_price, sell_price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)'
        );
        $st->execute([$name, $category, $buy, $sell, $stock, $image]);
        out(findProduct($pdo, (int) $pdo->lastInsertId()), 201);

    case 'PUT':
        $id = requireId();
        findProduct($pdo, $id); // 404 jika tidak ada
        [$name, $category, $buy, $sell, $stock, $image] = readProductInput(jsonBody());
        $st = $pdo->prepare(
            'UPDATE products SET name = ?, category = ?, buy_price = ?, sell_price = ?, stock = ?, image_url = ? WHERE id = ?'
        );
        $st->execute([$name, $category, $buy, $sell, $stock, $image, $id]);
        out(findProduct($pdo, $id));

    case 'DELETE':
        $id = requireId();
        findProduct($pdo, $id);
        $pdo->prepare('DELETE FROM products WHERE id = ?')->execute([$id]);
        out(['deleted' => true, 'id' => $id]);

    default:
        fail(405, 'Metode tidak didukung.');
}
