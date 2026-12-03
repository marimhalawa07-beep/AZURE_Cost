<?php
require_once __DIR__ . '/../config/db.php';
require_post();

$email = strtolower(trim($_POST['email'] ?? ''));
$pass  = $_POST['password'] ?? '';

if ($email === '' || $pass === '') {
    respond(false, 'Enter your email and password.', [], 422);
}

try {
    $stmt = db()->prepare('SELECT id, name, email, role, password_hash FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();
} catch (PDOException $e) {
    error_log($e->getMessage());
    respond(false, 'Server error. Please try again later.', [], 500);
}

/* One message for both cases so nobody can probe which emails exist */
if (!$user || !password_verify($pass, $user['password_hash'])) {
    respond(false, 'Incorrect email or password.', [], 401);
}

session_regenerate_id(true);   // new session id after login (blocks session fixation)
$_SESSION['user_id'] = (int) $user['id'];
$_SESSION['role']    = $user['role'];

respond(true, 'Login successful.', [
    'user' => [
        'id'    => (int) $user['id'],
        'name'  => $user['name'],
        'email' => $user['email'],
        'role'  => $user['role'],
    ],
]);
