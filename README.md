<p align="center">
  <img src="assets/og-image.png" alt="BOOKScout" width="640">
</p>

# BOOKScout

A book catalog you can browse, search, sort, filter and edit. Every change is stored in a MySQL database through PHP, so the collection is still there the next time you open it. It's a plain HTML, CSS and JavaScript front end with no frameworks.

Built as the individual project for CSCI 130 (Web Programming) at Fresno State.

## Features

- **Browse:** first, previous, next and last arrows with an "Item x of N" counter, and a layout that adapts to the window width.
- **Search, sort and filter:** search by title or author, sort by ID, title, author or pages, and filter by category.
- **Insert, edit and delete:** each book has a title, author, page count, read status, category and cover. The page only updates after the server confirms the change.
- **Cover uploads:** images are checked by their actual contents (PNG, JPG, GIF or WEBP, up to 10 MB), given a safe unique name and stored in `uploads/`.
- **Save and Load:** Save writes a backup copy of the list to `data/books.json`, and Load re-reads the list from the database.

## How it works

```text
Browser (index.html, style.css, index.js)  <--JSON over fetch-->  PHP scripts (php/)  <-->  MySQL (book_browser.books)
                                                                        |
                                                                        +--> uploads/ (cover images)
```

`index.js` keeps the books as `Book` objects and handles every button. It talks to one small PHP script per job, and each script validates its input and uses prepared statements.

## Project structure

```text
index.html          page layout
style.css           styling
index.js            front-end logic (Book class and Browser controller)
php/
  db.php            MySQL connection
  load.php          return all books as JSON
  insert.php        add a book
  update.php        change a book
  delete.php        remove a book
  upload.php        validate and store a cover image
  save.php          write the backup file data/books.json
  fetch_data.php    standalone version of load.php
sql/books.sql       creates the database and table, with 36 sample books
data/books.json     backup copy of the book list
uploads/            cover images
assets/             favicons, logo files and the share preview image
tests/              test pages for the PHP scripts
```

## Run it locally

You need [XAMPP](https://www.apachefriends.org/) or any setup with PHP 8.1 or newer and MySQL or MariaDB.

1. Copy this folder into XAMPP's web folder, for example `C:\xampp\htdocs\bookscout`.
2. In the XAMPP Control Panel, start **Apache** and **MySQL**.
3. Open phpMyAdmin at `http://localhost/phpmyadmin`, choose **Import**, and import `sql/books.sql`. This creates the `book_browser` database.
4. Open `http://localhost/bookscout/`.

The database login is set in `php/db.php`. It uses XAMPP's defaults (user `root`, no password), so change it if your setup differs and never reuse this login anywhere public.

## Testing

Open `tests/endpoints_test.html` and press **Run all**. It calls `load.php`, `insert.php`, `update.php`, `delete.php` and `save.php` with default values and shows a pass or fail for each. It also has a box for sending bad JSON to `save.php` to confirm the server refuses it, and `tests/upload_test.html` tests uploads on their own.

The full run adds and removes a throwaway book (which uses up one id) and overwrites `data/books.json` with the current database list.

## Notes

- There's no live demo, because the app needs PHP and MySQL, which static hosts like GitHub Pages don't run.
- The book covers in `uploads/` are included for coursework and demonstration only. They belong to their respective publishers.

## Author

Sergio Deluich
