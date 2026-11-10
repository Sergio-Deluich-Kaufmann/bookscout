<?php
// db.php - opens the MySQL connection ($conn) shared by the other PHP endpoints.
// Default XAMPP login: user root, empty password, database book_browser (see sql/books.sql).
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $conn = new mysqli('localhost', 'root', '', 'book_browser');
    $conn->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}
