<?php

@include __DIR__ . '/db.local.php';
defined('DB_HOST') || define('DB_HOST', 'localhost');
defined('DB_NAME') || define('DB_NAME', 'azure_coast_db');
defined('DB_USER') || define('DB_USER', 'azure_user');
defined('DB_PASS') || define('DB_PASS', 'AzurePassword123!');

/* Errors go to the Apache log, never into the JSON the browser reads */
ini_set('display_errors', '0');
error_reporting(E_ALL);

/* Stray output (a BOM or blank line in any file) is dropped by respond(), so the JSON stays valid */
ob_start();
header('Content-Type: application/json; charset=utf-8');

/* ngrok ends HTTPS itself and forwards plain HTTP to nginx, so also trust its header */
$isHttps = !empty($_SERVER['HTTPS']) || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';

/* Session cookie: hidden from JavaScript, HTTPS-only when possible, not sent from other sites */
ini_set('session.use_strict_mode', '1');
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Lax',
    'secure'   => $isHttps,
]);
session_start();

/* ---------- Helpers ---------- */
function respond($success, $message, $extra = [], $status = 200) {
    while (ob_get_level()) { ob_end_clean(); }
    http_response_code($status);
    echo json_encode(['success' => $success, 'message' => $message] + $extra);
    exit;
}

function require_post() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        respond(false, 'Method not allowed.', [], 405);
    }
}

/* For other endpoints (bookings, etc.):  $userId = require_login(); */
function require_login() {
    if (empty($_SESSION['user_id'])) {
        respond(false, 'Please log in first.', [], 401);
    }
    return (int) $_SESSION['user_id'];
}

function db() {
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO(
                'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
                DB_USER,
                DB_PASS,
                [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES   => false,
                ]
            );
        } catch (PDOException $e) {
            error_log($e->getMessage());
            respond(false, 'Could not connect to the database.', [], 500);
        }
    }
    return $pdo;
}
