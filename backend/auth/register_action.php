<?php
require_once __DIR__ . '/../config/db.php';
require_post();

$name    = trim($_POST['name'] ?? '');
$email   = strtolower(trim($_POST['email'] ?? ''));
$phone   = trim($_POST['phone'] ?? '');
$pass    = $_POST['password'] ?? '';
$confirm = $_POST['confirm_password'] ?? '';

/* Same rules as js/auth.js - the server is the one that really enforces them */
if (mb_strlen($name) < 3 || mb_strlen($name) > 100) {
    respond(false, 'Enter your full name (3 to 100 characters).', [], 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) {
    respond(false, 'Enter a valid email address, like name@example.com.', [], 422);
}
if (!preg_match('/^\+?\d{10,14}$/', $phone)) {
    respond(false, 'Enter a valid phone number using 10 to 14 digits.', [], 422);
}
if (strlen($pass) < 8 || !preg_match('/[A-Za-z]/', $pass) || !preg_match('/\d/', $pass)) {
    respond(false, 'Use a password with at least 8 characters, including a letter and a number.', [], 422);
}
if ($pass !== $confirm) {
    respond(false, 'Passwords do not match. Retype them and try again.', [], 422);
}

try {
    $check = db()->prepare('SELECT id FROM users WHERE email = ?');
    $check->execute([$email]);
    if ($check->fetch()) {
        respond(false, 'This email is already registered. Log in instead.', [], 409);
    }

    $insert = db()->prepare('INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)');
    $insert->execute([$name, $email, $phone, password_hash($pass, PASSWORD_DEFAULT)]);

    respond(true, 'Account created. Taking you to the login page...', [], 201);
} catch (PDOException $e) {
    error_log($e->getMessage());
    if ($e->getCode() === '23000') {   // UNIQUE(email) hit by a simultaneous sign-up
        respond(false, 'This email is already registered. Log in instead.', [], 409);
    }
    respond(false, 'Server error. Please try again later.', [], 500);
}
