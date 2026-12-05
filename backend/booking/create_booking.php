<?php
session_start();
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: text/plain");

$host = "localhost";
$user = "root";
$password = "";
$database = "the-wild-oasis";   // غيّر الاسم لو مختلف

$conn = mysqli_connect($host, $user, $password, $database);

if (!$conn) {
    echo "connection_failed";
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$user_id   = $data['user_id'] ?? $_SESSION['user_id'] ?? 1;
$cabin_id  = $data['cabin_id'] ?? 1;
$full_name = $data['full_name'] ?? null;
$email     = $data['email'] ?? null;
$check_in  = $data['check_in'] ?? null;
$check_out = $data['check_out'] ?? null;


if (!$full_name || !$email || !$check_in || !$check_out) {
    echo "missing_data";
    exit;
}

if ($check_out <= $check_in) {
    echo "invalid_dates";
    exit;
}

$query = "INSERT INTO bookings (user_id, cabin_id, full_name, email, check_in, check_out) 
        VALUES (?, ?, ?, ?, ?, ?)";

$stmt = mysqli_prepare($conn, $query);

mysqli_stmt_bind_param($stmt, "iissss", $user_id, $cabin_id, $full_name, $email, $check_in, $check_out);

if (mysqli_stmt_execute($stmt)) {
    echo "success";
} else {
    echo "error";
}

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>
