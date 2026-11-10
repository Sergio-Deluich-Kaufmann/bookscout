<?php
// delete.php - POST: deletes a book row from the books table by id.
// Expects a JSON body like {"id": 12}; replies {"success": true, "deleted": 1}.
require __DIR__ . '/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Use POST']);
    exit;
}

$body = json_decode(file_get_contents('php://input'), true);
$id = isset($body['id']) ? filter_var($body['id'], FILTER_VALIDATE_INT) : false;

if ($id === false || $id < 1) {
    http_response_code(400);
    echo json_encode(['error' => 'A valid book id is required']);
    exit;
}

$stmt = $conn->prepare('DELETE FROM books WHERE id = ?');
$stmt->bind_param('i', $id);
$stmt->execute();

echo json_encode(['success' => true, 'deleted' => $stmt->affected_rows]);
