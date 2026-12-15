<?php
// Endpoint cabang toko (JSON bersarang: "hours" adalah objek di dalam objek)
//   GET branches.php -> daftar cabang
require __DIR__ . '/config.php';

if (httpMethod() !== 'GET') {
    fail(405, 'Metode tidak didukung.');
}

$rows = db()->query('SELECT * FROM branches ORDER BY id')->fetchAll();
out(array_map(function (array $r) {
    return [
        'id'      => (int) $r['id'],
        'name'    => $r['name'],
        'address' => $r['address'],
        'lat'     => (float) $r['lat'],
        'lng'     => (float) $r['lng'],
        'hours'   => ['days' => $r['days'], 'open' => $r['open_time'], 'close' => $r['close_time']],
    ];
}, $rows));
