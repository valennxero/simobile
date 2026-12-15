<?php
// GET branches.php -> daftar cabang toko (JSON bersarang: "hours" adalah objek)
require 'koneksi.php';

$res = $conn->query("SELECT * FROM branches ORDER BY id");
if (!$res) {
    respond_error("Gagal membaca data cabang", 500);
}
$arr = [];
while ($r = $res->fetch_assoc()) {
    $arr[] = [
        "id"      => (int)$r['id'],
        "name"    => $r['name'],
        "address" => $r['address'],
        "lat"     => (float)$r['lat'],
        "lng"     => (float)$r['lng'],
        "hours"   => ["days" => $r['days'], "open" => $r['open_time'], "close" => $r['close_time']],
    ];
}
respond($arr);
