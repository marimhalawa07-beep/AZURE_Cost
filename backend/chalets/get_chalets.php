<?php
header("Content-Type: application/json; charset=utf-8");
require_once DIR . "/../config/db.php";
/// افتكر الاستضافه بس كده

$sql = "SELECT id, name, guests, location, price_per_night, image, description 
        FROM chalets 
        ORDER BY id ASC";

$stmt = mysqli_prepare($conn, $sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Could not prepare the query"
    ]);
    exit;
}

mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

$chalets = [];
while ($row = mysqli_fetch_assoc($result)) {
    $chalets[] = $row;
}

echo json_encode([
    "success" => true,
    "data"    => $chalets
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

mysqli_stmt_close($stmt);
mysqli_close($conn);
?>
