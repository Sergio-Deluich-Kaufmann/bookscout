<?php
// fetch_data.php: reads all books from the book_browser database and returns them as JSON.
header('Content-Type: application/json');
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    // connect (XAMPP defaults: user root, no password)
    $conn = new mysqli('localhost', 'root', '', 'book_browser');
    $conn->set_charset('utf8mb4');

    // get every book, in id order
    $result = $conn->query('SELECT id, title, author, pages, is_read, genre, cover FROM books ORDER BY id');

    // turn the rows into an array, converting text values to numbers
    $books = [];
    while ($row = $result->fetch_assoc()) {
        $row['id'] = (int) $row['id'];
        $row['pages'] = (int) $row['pages'];
        $row['is_read'] = (int) $row['is_read'];
        $books[] = $row;
    }

    // send the array as JSON
    echo json_encode($books);
    $conn->close();
} catch (mysqli_sql_exception $e) {
    // database problem: reply with an error instead of crashing
    http_response_code(500);
    echo json_encode(['error' => 'Could not fetch the books from the database']);
}
