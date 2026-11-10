<?php
// load.php - GET: reads all books from the database and echoes them as a JSON array
// for the fetch() call in data_browser.js.
require __DIR__ . '/db.php';

header('Content-Type: application/json');

$result = $conn->query('SELECT id, title, author, pages, is_read, genre, cover FROM books ORDER BY id');

$books = [];
while ($row = $result->fetch_assoc()) {
    // MySQL returns every column as a string; the page expects real numbers
    $row['id'] = (int) $row['id'];
    $row['pages'] = (int) $row['pages'];
    $row['is_read'] = (int) $row['is_read'];
    $books[] = $row;
}

echo json_encode($books);
