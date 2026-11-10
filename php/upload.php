<?php
// upload.php - POST (multipart/form-data, field "cover"): saves an uploaded cover image into ../uploads/
// and replies with its path, e.g. {"success": true, "path": "uploads/my_cover-3f9a1c2b.png"}.
header('Content-Type: application/json');

function fail($code, $message) {
    http_response_code($code);
    echo json_encode(['error' => $message]);
    exit;
}

const MAX_BYTES = 10 * 1024 * 1024;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Use POST');
}
if (!isset($_FILES['cover']) || is_array($_FILES['cover']['name'])) {
    fail(400, 'No file was sent (expected a form field named "cover")');
}

$file = $_FILES['cover'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    $messages = [
        UPLOAD_ERR_INI_SIZE  => 'The file is larger than the server allows',
        UPLOAD_ERR_FORM_SIZE => 'The file is larger than the form allows',
        UPLOAD_ERR_PARTIAL   => 'The upload was interrupted',
        UPLOAD_ERR_NO_FILE   => 'No file was chosen',
    ];
    fail(400, $messages[$file['error']] ?? 'The upload failed');
}
if ($file['size'] > MAX_BYTES) {
    fail(413, 'The image is too large (10 MB limit)');
}

// trust the file's contents, not its name or the type the browser claims
$info = @getimagesize($file['tmp_name']);
$types = [IMAGETYPE_PNG => 'png', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_GIF => 'gif', IMAGETYPE_WEBP => 'webp'];
if ($info === false || !isset($types[$info[2]])) {
    fail(415, 'Only PNG, JPG, GIF or WEBP images are allowed');
}

// safe, unique name: plain letters/digits from the original name plus a random suffix,
// so a path like ../../x.php can't escape the folder and an existing cover is never overwritten
$base = strtolower(preg_replace('/[^A-Za-z0-9]+/', '_', pathinfo($file['name'], PATHINFO_FILENAME)));
$base = substr(trim($base, '_'), 0, 60);
if ($base === '') {
    $base = 'cover';
}
$name = $base . '-' . bin2hex(random_bytes(4)) . '.' . $types[$info[2]];

$dir = __DIR__ . '/../uploads/';
if (!is_dir($dir) && !mkdir($dir, 0755, true)) {
    fail(500, 'The uploads folder is missing');
}
if (!move_uploaded_file($file['tmp_name'], $dir . $name)) {
    fail(500, 'Could not save the file');
}

http_response_code(201);
echo json_encode(['success' => true, 'path' => 'uploads/' . $name]);
