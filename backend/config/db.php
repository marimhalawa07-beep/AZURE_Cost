<?php
$host     = "localhost";
$user     = "root";
$password = "";              // فاضي في XAMPP
$database = "azure_coast"; // اسم قاعدة البيانات

$conn = mysqli_connect($host, $user, $password, $database);

if (!$conn) {
    die(json_encode([
        "success" => false,
        "message" => "Database connection failed: " . mysqli_connect_error()
    ]));
}

// عشان العربي يشتغل صح
mysqli_set_charset($conn, "utf8mb4");
?>