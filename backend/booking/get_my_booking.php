<?php
session_start();
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$host = "localhost";
$user = "root";
$password = "";
$database = "the-wild-oasis";  // افتكر غير الاسم بعد اما نخلص كل حاجه خالص

$conn = mysqli_connect($host, $user, $password, $database);

if (!$conn) {
    echo json_encode(["error" => "connection_failed"]);
    exit;
}

// مؤقتًا نفس الـ user_id اللي بنستخدمه في الحجز
$user_id = 1;
if (!isset($_SESSION['user_id'])) {
    $_SESSION['user_id'] = $user_id;
} else {
    $user_id = $_SESSION['user_id'];
}

$query = "SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC";
$stmt = mysqli_prepare($conn, $query);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

$bookings = [];
while ($row = mysqli_fetch_assoc($result)) {
    $bookings[] = $row;
}

echo json_encode($bookings);

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>
