<?php
// save_test.php - standalone test of the "write a file on the server" step, using the pattern from the Week 11 lab:
// use the posted value, or a default when nothing was posted, so it works without an AJAX call.
// Open it in the browser (http://localhost/.../tests/save_test.php), or send a value with the form below.
if (isset($_POST["myvar"])) {
    $myvar = $_POST["myvar"];
} else {
    $myvar = "Default value";
}

$file = __DIR__ . '/save_test_output.txt';
$ok = file_put_contents($file, $myvar . "\n", LOCK_EX) !== false;

echo '<p>myvar = ' . htmlspecialchars($myvar) . '</p>';
echo '<p>' . ($ok
    ? 'Saved to save_test_output.txt: ' . htmlspecialchars(file_get_contents($file))
    : 'Could not write the file') . '</p>';
?>
<form method="post">
    <input name="myvar" placeholder="myvar">
    <button type="submit">Save</button>
</form>
