<?php

require 'koneksi.php';

$base64Image = $_POST['base64'] ?? '';
if ($base64Image === '' || strpos($base64Image, ',') === false) {
    respond(["result" => "fail", "error" => "Data gambar kosong", "message" => "Data gambar kosong"]);
}

list(, $base64Image) = explode(',', $base64Image, 2);
$imageData = base64_decode($base64Image, true);
if ($imageData === false || @getimagesizefromstring($imageData) === false) {
    respond(["result" => "fail", "error" => "File bukan gambar yang valid", "message" => "File bukan gambar yang valid"]);
}
if (strlen($imageData) > 3 * 1024 * 1024) {
    respond(["result" => "fail", "error" => "Ukuran gambar maksimal 3 MB", "message" => "Ukuran gambar maksimal 3 MB"]);
}

$name = preg_replace('/[^A-Za-z0-9_-]/', '_', $_POST['name'] ?? 'image');
$filename = $name . '.png';
$savePath = __DIR__ . '/images/';
if (!is_dir($savePath)) {
    @mkdir($savePath, 0755, true);
}

if (@file_put_contents($savePath . $filename, $imageData) !== false) {
    respond(["result" => "success", "file" => $filename]);
}
respond(["result" => "fail", "error" => "Gagal menulis file (cek permission folder images)", "message" => "Gagal menulis file (cek permission folder images)"]);
