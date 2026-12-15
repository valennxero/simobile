<?php

const DB_HOST = 'localhost';
const DB_NAME = 'hybrid_160424066';
const DB_USER = 'hybrid_160424066';
const DB_PASS = 'ubaya';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

class ApiError extends Exception {}

function fail(int $code, string $message): void
{
    throw new ApiError($message, $code);
}

set_exception_handler(function (Throwable $e) {
    if ($e instanceof ApiError) {
        $code = $e->getCode();
        $message = $e->getMessage();
    } else {
        error_log($e->getMessage()); // detail hanya di log server, tidak dibocorkan ke pengguna
        $code = 500;
        $message = 'Terjadi kesalahan di server.';
    }
    http_response_code($code);
    echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
});

function out($data, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO(
                'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
                DB_USER,
                DB_PASS,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                ]
            );
        } catch (PDOException $e) {
            error_log($e->getMessage());
            fail(500, 'Tidak dapat terhubung ke database. Periksa config.php.');
        }
    }
    return $pdo;
}

// Metode HTTP yang dimaksud. Aplikasi mengirim PUT/DELETE sebagai
// POST + parameter ?_method=PUT / ?_method=DELETE (method override), karena sebagian
// hosting memblokir PUT/DELETE. Pemanggilan dengan metode asli tetap didukung.
function httpMethod(): string
{
    $m = strtoupper($_SERVER['REQUEST_METHOD']);
    if ($m === 'POST' && isset($_GET['_method'])) {
        $override = strtoupper((string) $_GET['_method']);
        if (in_array($override, ['PUT', 'PATCH', 'DELETE'], true)) {
            return $override;
        }
    }
    return $m;
}

// Membaca body request (JSON) menjadi array
function jsonBody(): array
{
    $data = json_decode(file_get_contents('php://input'), true);
    if (!is_array($data)) {
        fail(400, 'Body request harus berupa JSON yang valid.');
    }
    return $data;
}

function requireId(): int
{
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    if ($id <= 0) {
        fail(400, 'Parameter id wajib diisi.');
    }
    return $id;
}
