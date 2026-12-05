<?php
header("Content-Type: application/json; charset=utf-8");
require_once DIR . "/../config/db.php";
/// ابقى افتكر ظبط الاستضافه بعد اما كله يخلص

$id = isset($_GET["id"]) ? filter_var($_GET["id"], FILTER_VALIDATE_INT) : false;

if (!$id || $id < 1) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "A valid chalet id is required"
    ]);
    exit;
}

$sql = "SELECT id, name, guests, location, price_per_night, image, description
        FROM chalets
        WHERE id = ?";

$stmt = mysqli_prepare($conn, $sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Could not prepare the query"
    ]);
    exit;
}

mysqli_stmt_bind_param($stmt, "i", $id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);
$chalet = mysqli_fetch_assoc($result);

if (!$chalet) {
    http_response_code(404);
    echo json_encode([
        "success" => false,
        "message" => "Chalet not found"
    ]);
    exit;
}

echo json_encode([
    "success" => true,
    "chalet" => $chalet
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>
