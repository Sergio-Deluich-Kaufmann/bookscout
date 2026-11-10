<?php
// save.php - POST: receives the full books array as JSON from the page and writes it to ../data/books.json
// as a backup snapshot on the server, then replies {"status": 1, "saved": <count>}.
// The database stays the source of truth; this file is only a copy of it (and the seed for sql/books.sql).
header('Content-Type: application/json');

function fail($code, $message) {
    http_response_code($code);
    echo json_encode(['error' => $message]);
    exit;
}

const MAX_BOOKS = 5000;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Use POST');
}

$items = json_decode(file_get_contents('php://input'), true);
if (!is_array($items) || !array_is_list($items)) {
    fail(400, 'Expected a JSON array of books');
}
if (count($items) === 0) {
    fail(400, 'Nothing to save');
}
if (count($items) > MAX_BOOKS) {
    fail(400, 'Too many books');
}

$genres = ['self-help', 'psychology', 'business', 'design', 'programming', 'philosophy'];

// keep only the known fields, with the right types; refuse the whole save if any book is invalid
$clean = [];
$seen = [];
foreach ($items as $i => $item) {
    $n = $i + 1;
    if (!is_array($item)) {
        fail(400, "Book $n is not valid");
    }
    $id     = filter_var($item['id'] ?? null, FILTER_VALIDATE_INT);
    $title  = trim((string) ($item['title'] ?? ''));
    $author = trim((string) ($item['author'] ?? ''));
    $pages  = filter_var($item['pages'] ?? null, FILTER_VALIDATE_INT);
    $genre  = (string) ($item['genre'] ?? '');
    $cover  = trim((string) ($item['cover'] ?? ''));

    if ($id === false || $id < 1 || isset($seen[$id])) {
        fail(400, "Book $n has a missing or repeated id");
    }
    if ($title === '' || $author === '' || mb_strlen($title) > 255 || mb_strlen($author) > 255) {
        fail(400, "Book $n needs a title and an author (up to 255 characters each)");
    }
    if ($pages === false || $pages < 0) {
        fail(400, "Book $n has an invalid page count");
    }
    if (!in_array($genre, $genres, true)) {
        fail(400, "Book $n has an unknown category");
    }
    if (mb_strlen($cover) > 255) {
        fail(400, "Book $n has a cover path that is too long");
    }

    $seen[$id] = true;
    $clean[] = [
        'id'      => $id,
        'title'   => $title,
        'author'  => $author,
        'pages'   => $pages,
        'is_read' => !empty($item['is_read']) ? 1 : 0,
        'genre'   => $genre,
        'cover'   => $cover,
    ];
}

$json = json_encode($clean, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

// write to a temporary file, then swap it in, so a failure can't leave a half-written backup
$dir  = __DIR__ . '/../data/';
$path = $dir . 'books.json';
$tmp  = $dir . 'books.json.tmp';
if (!is_dir($dir) && !mkdir($dir, 0755, true)) {
    fail(500, 'The data folder is missing');
}
if (file_put_contents($tmp, $json . "\n", LOCK_EX) === false || !rename($tmp, $path)) {
    @unlink($tmp);
    fail(500, 'Could not write the backup file');
}

echo json_encode(['status' => 1, 'saved' => count($clean)]);
