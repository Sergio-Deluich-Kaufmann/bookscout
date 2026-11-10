<?php
// update.php - POST: updates an existing book row (title, author, pages, is_read, genre, cover) by id.
// Expects a JSON body: {"id", "title", "author", "pages", "is_read", "genre", "cover"}
// and replies with the stored row: {"success": true, "book": {...}}.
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

$id     = filter_var($body['id'] ?? null, FILTER_VALIDATE_INT);
$title  = trim((string) ($body['title'] ?? ''));
$author = trim((string) ($body['author'] ?? ''));
$cover  = trim((string) ($body['cover'] ?? ''));
$genre  = (string) ($body['genre'] ?? '');
$pages  = filter_var($body['pages'] ?? 0, FILTER_VALIDATE_INT);
$isRead = !empty($body['is_read']) ? 1 : 0;

if ($id === false || $id < 1) {
    fail(400, 'A valid book id is required');
}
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

$stmt = $conn->prepare('UPDATE books SET title = ?, author = ?, pages = ?, is_read = ?, genre = ?, cover = ? WHERE id = ?');
$stmt->bind_param('ssiissi', $title, $author, $pages, $isRead, $genre, $cover, $id);
$stmt->execute();

// affected_rows is 0 both for "no such id" and "nothing changed", so look the row up to tell them apart
if ($stmt->affected_rows === 0) {
    $check = $conn->prepare('SELECT id FROM books WHERE id = ?');
    $check->bind_param('i', $id);
    $check->execute();
    if ($check->get_result()->num_rows === 0) {
        fail(404, 'Book not found');
    }
}

echo json_encode([
    'success' => true,
    'book' => [
        'id'      => $id,
        'title'   => $title,
        'author'  => $author,
        'pages'   => $pages,
        'is_read' => $isRead,
        'genre'   => $genre,
        'cover'   => $cover,
    ],
]);
