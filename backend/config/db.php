<?php
/* Azure Coast - shared backend config (DB connection, session, JSON helpers)
   Every endpoint starts with: require_once __DIR__ . '/../config/db.php';

   Run this SQL once (phpMyAdmin on XAMPP, or `sudo mysql` on Linux):

   CREATE DATABASE IF NOT EXISTS azure_coast CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   USE azure_coast;
   CREATE TABLE IF NOT EXISTS users (
     id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
     name          VARCHAR(100) NOT NULL,
     email         VARCHAR(150) NOT NULL UNIQUE,
     phone         VARCHAR(20)  NOT NULL,
     password_hash VARCHAR(255) NOT NULL,
     role          ENUM('user','admin') NOT NULL DEFAULT 'user',
     created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
   );
*/

/* ---------- Configuration ----------
   Defaults = XAMPP (user root, no password), so teammates need no setup.
   On a real server create backend/config/db.local.php and keep it OUT of git:
       <?php define('DB_USER', 'azure_user'); define('DB_PASS', 'your-password');
*/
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
