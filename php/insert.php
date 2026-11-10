<?php
// insert.php - POST: adds a new book row to the books table and returns it (with its new id) as JSON.
// Expects a JSON body: {"title", "author", "pages", "is_read", "genre", "cover"}.
require __DIR__ . '/db.php';

header('Content-Type: application/json');

function fail($code, $message) {
    http_response_code($code);
    echo json_encode(['error' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Use POST');
}

$body = json_decode(file_get_contents('php://input'), true);
if (!is_array($body)) {
    fail(400, 'Expected a JSON body');
}

$genres = ['self-help', 'psychology', 'business', 'design', 'programming', 'philosophy'];

$title  = trim((string) ($body['title'] ?? ''));
$author = trim((string) ($body['author'] ?? ''));
$cover  = trim((string) ($body['cover'] ?? ''));
$genre  = (string) ($body['genre'] ?? '');
$pages  = filter_var($body['pages'] ?? 0, FILTER_VALIDATE_INT);
$isRead = !empty($body['is_read']) ? 1 : 0;

if ($title === '' || mb_strlen($title) > 255) {
    fail(400, 'A title (up to 255 characters) is required');
}
if ($author === '' || mb_strlen($author) > 255) {
    fail(400, 'An author (up to 255 characters) is required');
}
if ($pages === false || $pages < 0) {
    fail(400, 'Pages must be a whole number, 0 or more');
}
if (!in_array($genre, $genres, true)) {
    fail(400, 'Unknown category');
}
if (mb_strlen($cover) > 255) {
    fail(400, 'The cover path is too long');
}

$stmt = $conn->prepare('INSERT INTO books (title, author, pages, is_read, genre, cover) VALUES (?, ?, ?, ?, ?, ?)');
$stmt->bind_param('ssiiss', $title, $author, $pages, $isRead, $genre, $cover);
$stmt->execute();

http_response_code(201);
echo json_encode([
    'success' => true,
    'book' => [
        'id'      => $conn->insert_id,
        'title'   => $title,
        'author'  => $author,
        'pages'   => $pages,
        'is_read' => $isRead,
        'genre'   => $genre,
        'cover'   => $cover,
    ],
]);
