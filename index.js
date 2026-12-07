// Older data used other spellings for some categories; map them onto the dropdown values
const GENRE_ALIASES = { technology: 'programming' };

function normalizeGenre(genre) {
    var key = String(genre || '').trim().toLowerCase();
    return GENRE_ALIASES[key] || key;
}

// Book class
class Book {
    constructor({ id, title, author, pages, is_read, genre, cover }) {
        this.id = id;
        this.title = title;
        this.author = author;
        this.pages = pages;
        this.is_read = !!is_read;
        this.genre = normalizeGenre(genre);
        this.cover = cover;
    }
}

// Browser controller
const Browser = (() => {
    const ROWS_PER_PAGE = 1;
    const MAX_COVER_BYTES = 10 * 1024 * 1024;   // same limit as php/upload.php
    let booksPerPage = 6;   // columns x ROWS_PER_PAGE, kept in sync with the grid by fitPageSize()

    // state variables
    let allBooks = [];
    let filtered = [];
    let currentPage = 0;
    let selectedId = null;
    let activeGenre = null;
    let searchText = '';
    let editingId = null;

    // DOM elements
    const layout = document.getElementById('layout');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const grid = document.getElementById('book-grid');
    const counter = document.getElementById('counter');
    const itemIndex = document.getElementById('item-index');
    const itemTotal = document.getElementById('item-total');
    const bookCount = document.getElementById('book-count');
    const searchInput = document.getElementById('search');
    const sortSelect = document.getElementById('sort');
    const categorySelect = document.getElementById('category');
    const btnFirst = document.getElementById('first-btn');
    const btnPrev = document.getElementById('prev-btn');
    const btnNext = document.getElementById('next-btn');
    const btnLast = document.getElementById('last-btn');
    const btnLoad = document.getElementById('load-btn');
    const btnSave = document.getElementById('save-btn');
    const btnInsert = document.getElementById('insert-btn');
    const btnEdit = document.getElementById('edit-btn');
    const btnDelete = document.getElementById('delete-btn');

    // pagination helper functions
    function totalPages() {
        return Math.max(1, Math.ceil(filtered.length / booksPerPage)); // ensure at least 1 page
    }

    function pageBooks() {
        const start = currentPage * booksPerPage;
        return filtered.slice(start, start + booksPerPage);
    }

    // the grid fits as many columns as the width allows, so a page is whole rows of them
    function fitPageSize() {
        const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
        const next = Math.max(1, cols) * ROWS_PER_PAGE;
        if (next === booksPerPage) return false;
        // keep the selected book (else the first visible one) on screen
        const selectedIndex = filtered.findIndex(b => b.id === selectedId);
        const anchor = selectedIndex >= 0 ? selectedIndex : currentPage * booksPerPage;
        booksPerPage = next;
        currentPage = Math.floor(anchor / booksPerPage);
        return true;
    }

    function applySort() {
        const val = sortSelect.value || 'id';
        filtered.sort((a, b) => {
            if (val === 'id') return a.id - b.id;
            if (val === 'pages') return a.pages - b.pages;
            return String(a[val]).localeCompare(String(b[val]));
        });
    }

    function applyFilter() {
        const q = searchText.trim().toLowerCase();
        filtered = allBooks.filter(b => {
            if (activeGenre && b.genre !== activeGenre) return false;
            if (!q) return true;
            return String(b.title).toLowerCase().includes(q) || String(b.author).toLowerCase().includes(q);
        });
    }

    function refresh() {
        fitPageSize();
        applyFilter();
        applySort();
        currentPage = Math.min(currentPage, totalPages() - 1);
        render();
    }

    function render() {
        const books = pageBooks();

        // keep one book selected on the visible page so "Item x of y" always has a value
        if (!books.some(b => b.id === selectedId)) {
            selectedId = books.length ? books[0].id : null;
        }

        grid.innerHTML = '';
        if (!books.length) {
            grid.innerHTML = '<p class="empty-state">No books match.</p>';
        }
        books.forEach(book => grid.appendChild(buildCard(book)));
        if (window.lucide) lucide.createIcons();

        updateFooter();
    }

    function updateFooter() {
        const tp = totalPages();
        const idx = filtered.findIndex(b => b.id === selectedId);
        itemIndex.textContent = idx >= 0 ? idx + 1 : '–';
        itemTotal.textContent = filtered.length;
        counter.textContent = currentPage + 1;
        bookCount.textContent = allBooks.filter(function (b) { return !b.isNew; }).length;   // saved books only

        btnFirst.disabled = currentPage === 0;
        btnPrev.disabled = currentPage === 0;
        btnNext.disabled = currentPage >= tp - 1;
        btnLast.disabled = currentPage >= tp - 1;
    }

    function select(id) {
        selectedId = id;
        const cards = grid.querySelectorAll('.book-card');
        for (let i = 0; i < cards.length; i++) {
            cards[i].classList.toggle('selected', Number(cards[i].dataset.id) === selectedId);
        }
        updateFooter();
    }

    // re-sort and jump to the page that holds this book
    function showBook(book) {
        applyFilter();
        applySort();
        currentPage = Math.max(0, Math.floor(filtered.indexOf(book) / booksPerPage));
        render();
    }

    // close the edit form; a new book that was never saved (isNew) is dropped
    function closeEditor() {
        editingId = null;
        if (!allBooks.some(function (b) { return b.isNew; })) return;
        allBooks = allBooks.filter(function (b) { return !b.isNew; });
        applyFilter();
        applySort();
        currentPage = Math.min(currentPage, totalPages() - 1);
    }

    //build card from data
    function buildCard(book) {
        const card = document.createElement('article');
        card.className = 'book-card' + (book.id === selectedId ? ' selected' : '');
        card.dataset.id = book.id;

        const coverHtml = book.cover
            ? '<img src="' + escHtml(book.cover) + '" alt="' + escHtml(book.title) + ' cover" onerror="this.style.display=\'none\'">'
            : '';

        card.innerHTML =
            '<div class="cover">' + coverHtml + '</div>' +
            '<div class="card-body">' +
            '<p class="title">' + escHtml(book.title) + '</p>' +
            '<p class="author">' + escHtml(book.author) + '</p>' +
            '<p class="pages">' + (book.pages ? book.pages + ' pages' : 'Pages unknown') + '</p>' +
            '<label class="read-state">' +
            '<input type="checkbox"' + (book.is_read ? ' checked' : '') + '>' +
            'Read' +
            '</label>' +
            '</div>' +
            '<div class="card-foot">' +
            '<span class="book-id">#' + padId(book.id) + '</span>' +
            '<span class="genre">' + escHtml(genreLabel(book.genre)) + '</span>' +
            '</div>';

        card.addEventListener('click', function (e) {
            // clicks on the edit form's own buttons bubble up here; they are not selections
            if (card.classList.contains('editing')) return;
            if (e.target.type === 'checkbox') {
                // the Read tick is saved straight away; if the server says no, put the tick back
                var box = e.target;
                updateBook(book, { is_read: box.checked ? 1 : 0 })
                    .catch(function (err) {
                        box.checked = !box.checked;
                        alert('Could not save the change: ' + err.message);
                    });
                return;
            }
            select(book.id);
        });

        return card;
    }

    function enterEditMode() {
        var book = null;
        for (var i = 0; i < allBooks.length; i++) {
            if (allBooks[i].id === selectedId) { book = allBooks[i]; break; }
        }
        if (!book) { alert('Select a book first.'); return; }

        editingId = book.id;
        var cardEl = grid.querySelector('[data-id="' + book.id + '"]');
        if (!cardEl) return;

        // genre options come from the category dropdown, so there is one list of categories
        var opts = [...categorySelect.options].filter(function (o) { return o.value; }).map(function (o) {
            return '<option value="' + o.value + '"' + (book.genre === o.value ? ' selected' : '') + '>' + o.textContent + '</option>';
        }).join('');

        cardEl.classList.add('editing');
        cardEl.innerHTML =
            '<div class="cover">' +
            '<img id="edit-preview" src="' + escHtml(book.cover || '') + '" alt="Cover preview" onerror="this.style.display=\'none\'">' +
            '</div>' +
            '<input class="cover-file" type="file" id="edit-cover" accept="image/*">' +
            '<div class="card-body">' +
            '<input type="text"   id="edit-title"  value="' + escHtml(book.title) + '" placeholder="Title">' +
            '<input type="text"   id="edit-author" value="' + escHtml(book.author) + '" placeholder="Author">' +
            '<input type="number" id="edit-pages"  value="' + book.pages + '" placeholder="Pages" min="0">' +
            '<label class="read-state">' +
            '<input type="checkbox" id="edit-read"' + (book.is_read ? ' checked' : '') + '>' +
            'Read' +
            '</label>' +
            '</div>' +
            '<div class="card-foot">' +
            '<span class="book-id">' + (book.isNew ? 'New' : '#' + padId(book.id)) + '</span>' +
            '<select id="edit-genre">' + opts + '</select>' +
            '</div>' +
            '<div class="edit-actions">' +
            '<button type="button" class="btn btn-primary" id="save-edit-btn"><i data-lucide="check"></i> Save</button>' +
            '<button type="button" class="btn btn-soft" id="cancel-edit-btn"><i data-lucide="x"></i> Cancel</button>' +
            '</div>';
        if (window.lucide) lucide.createIcons();
        cardEl.scrollIntoView({ block: 'nearest' });

        document.getElementById('edit-cover').addEventListener('change', function (e) {
            var file = e.target.files[0];
            if (!file) return;
            if (file.size > MAX_COVER_BYTES) {
                alert('That image is too large (the limit is 10 MB).');
                e.target.value = '';
                return;
            }
            var prev = document.getElementById('edit-preview');
            prev.style.display = 'block';
            prev.src = URL.createObjectURL(file);   // preview only; the file goes to the server on Save
            book._pendingFile = file;
        });

        document.getElementById('save-edit-btn').addEventListener('click', function () {
            if (book.isNew) { saveNewBook(book, this); return; }
            saveEdit(book, this);
        });

        document.getElementById('cancel-edit-btn').addEventListener('click', function () {
            if (book.isNew) selectedId = null;   // cancelling a new book discards it
            closeEditor();
            refresh();
        });
    }

    function loadFromJSON(data) {
        allBooks = data.map(function (obj) { return new Book(obj); });
        editingId = null;
        selectedId = null;
        activeGenre = null;
        searchText = '';
        searchInput.value = '';
        categorySelect.value = '';
        currentPage = 0;
        refresh();
    }

    // fetch every book from the database (php/load.php) and show them
    function loadBooks() {
        return fetch('php/load.php').then(parseReply).then(loadFromJSON);
    }

    // send the whole list to php/save.php, which writes a backup copy to data/books.json on the server
    function saveBackup() {
        var data = allBooks.filter(function (b) { return !b.isNew; }).map(function (b) {
            return {
                id: b.id, title: b.title, author: b.author,
                pages: b.pages, is_read: b.is_read ? 1 : 0,
                genre: b.genre, cover: b.cover
            };
        });
        return postJSON('php/save.php', data);
    }

    // briefly show a confirmation word on a sidebar button
    function flash(btn, text) {
        var label = btn.querySelector('span');
        if (!btn.dataset.label) btn.dataset.label = label.textContent;
        label.textContent = text;
        clearTimeout(btn.flashTimer);
        btn.flashTimer = setTimeout(function () { label.textContent = btn.dataset.label; }, 1500);
    }

    // Insert opens a blank form for a new book. It is only a draft (isNew) with a temporary id;
    // nothing reaches the database until Save succeeds, and Cancel throws the draft away.
    function insertBook() {
        closeEditor();
        var maxId = 0;
        allBooks.forEach(function (b) { if (b.id > maxId) maxId = b.id; });
        var book = new Book({
            id: maxId + 1, title: '', author: '',
            pages: 0, is_read: false, genre: activeGenre || 'self-help', cover: ''
        });
        book.isNew = true;
        allBooks.push(book);
        selectedId = book.id;
        searchText = '';
        searchInput.value = '';
        showBook(book);
        enterEditMode();
    }

    // send the filled-in form to insert.php; the database picks the real id
    function saveNewBook(book, saveBtn) {
        var title = document.getElementById('edit-title').value.trim();
        if (!title) { alert('Please enter a title.'); return; }

        saveBtn.disabled = true;   // no double submits while the request is running
        var fields = {
            title: title,
            author: document.getElementById('edit-author').value.trim() || 'Unknown',
            pages: Number(document.getElementById('edit-pages').value) || 0,
            is_read: document.getElementById('edit-read').checked ? 1 : 0,
            genre: document.getElementById('edit-genre').value
        };
        // upload the cover first; the database only ever gets the path of a file that is really on the server
        uploadCover(book)
            .then(function (cover) {
                fields.cover = cover;
                return postJSON('php/insert.php', fields);
            })
            .then(function (data) {
                Object.assign(book, new Book(data.book));   // take the row the database stored
                delete book.isNew;
                delete book._pendingFile;
                editingId = null;
                selectedId = book.id;
                showBook(book);
            })
            .catch(function (err) {
                saveBtn.disabled = false;
                alert('Could not save the new book: ' + err.message);
            });
    }

    // send a book to update.php with some fields changed; on success the page's copy takes the stored row
    function updateBook(book, changes) {
        var fields = {
            id: book.id, title: book.title, author: book.author, pages: book.pages,
            is_read: book.is_read ? 1 : 0, genre: book.genre, cover: book.cover || ''
        };
        Object.assign(fields, changes);
        return postJSON('php/update.php', fields).then(function (data) {
            Object.assign(book, new Book(data.book));
        });
    }

    // Save in the edit form for an existing book
    function saveEdit(book, saveBtn) {
        saveBtn.disabled = true;   // no double submits while the request is running
        var changes = {
            title: document.getElementById('edit-title').value.trim() || book.title,
            author: document.getElementById('edit-author').value.trim() || book.author,
            pages: Number(document.getElementById('edit-pages').value) || 0,
            is_read: document.getElementById('edit-read').checked ? 1 : 0,
            genre: document.getElementById('edit-genre').value
        };
        uploadCover(book)
            .then(function (cover) {
                changes.cover = cover;
                return updateBook(book, changes);
            })
            .then(function () {
                delete book._pendingFile;
                editingId = null;
                showBook(book);   // the new title or page count may change where it sorts
            })
            .catch(function (err) {
                saveBtn.disabled = false;
                alert('Could not save the changes: ' + err.message);
            });
    }

    function escHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // show a message in the grid instead of cards (e.g. when the server is unreachable)
    function showError(message) {
        grid.innerHTML = '<p class="empty-state">' + escHtml(message) + '</p>';
    }

    // read a PHP reply as JSON; anything but success becomes an Error carrying the server's message
    function parseReply(r) {
        return r.json().then(function (data) {
            if (!r.ok || data.error) throw new Error(data.error || 'server returned ' + r.status);
            return data;
        });
    }

    // POST a JSON body to a PHP endpoint; resolves with the parsed reply, rejects on any error
    function postJSON(url, payload) {
        return fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        }).then(parseReply);
    }

    // POST a FormData (used for file uploads); the browser sets the multipart headers itself
    function postForm(url, formData) {
        return fetch(url, { method: 'POST', body: formData }).then(parseReply);
    }

    // upload the cover picked in the edit form (if any); resolves with the cover path to store
    function uploadCover(book) {
        if (!book._pendingFile) return Promise.resolve(book.cover || '');
        var form = new FormData();
        form.append('cover', book._pendingFile);
        return postForm('php/upload.php', form).then(function (data) { return data.path; });
    }

    function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

    function padId(id) { return String(id).padStart(3, '0'); }

    // display name of a category, taken from the category dropdown
    function genreLabel(genre) {
        var opt = [...categorySelect.options].find(function (o) { return o.value === genre; });
        return opt ? opt.textContent : capitalize(genre);
    }

    function setSidebarOpen(open) {
        layout.classList.toggle('collapsed', !open);
        sidebarToggle.setAttribute('aria-expanded', String(open));
    }

    function init() {
        // moving to another page closes any open edit form (an unsaved new book is dropped)
        btnFirst.addEventListener('click', function () { closeEditor(); currentPage = 0; render(); });
        btnPrev.addEventListener('click', function () { closeEditor(); currentPage = Math.max(0, currentPage - 1); render(); });
        btnNext.addEventListener('click', function () { closeEditor(); currentPage = Math.min(currentPage + 1, totalPages() - 1); render(); });
        btnLast.addEventListener('click', function () { closeEditor(); currentPage = totalPages() - 1; render(); });

        searchInput.addEventListener('input', function () {
            closeEditor();
            searchText = searchInput.value;
            currentPage = 0;
            refresh();
        });

        sortSelect.addEventListener('change', function () {
            closeEditor();
            currentPage = 0;
            refresh();
        });

        categorySelect.addEventListener('change', function () {
            closeEditor();
            activeGenre = categorySelect.value || null;
            currentPage = 0;
            refresh();
        });

        sidebarToggle.addEventListener('click', function () {
            setSidebarOpen(layout.classList.contains('collapsed'));
        });
        // on narrow screens the side menu is a drawer, so start with it closed
        if (window.matchMedia('(max-width: 760px)').matches) setSidebarOpen(false);

        // resizing the window or the side menu changes the column count, so re-page
        new ResizeObserver(function () {
            if (editingId !== null) return;   // don't rebuild the card being edited
            if (fitPageSize() && allBooks.length) render();
        }).observe(grid.parentElement);

        // Load: refresh the page from the database (drops any unsaved new book)
        btnLoad.addEventListener('click', function () {
            loadBooks()
                .then(function () { flash(btnLoad, 'Loaded'); })
                .catch(function (err) { alert('Could not load the books: ' + err.message); });
        });

        // Save: write a backup copy of the list to the server
        btnSave.addEventListener('click', function () {
            saveBackup()
                .then(function () { flash(btnSave, 'Saved'); })
                .catch(function (err) { alert('Could not save the backup: ' + err.message); });
        });
        btnInsert.addEventListener('click', insertBook);
        btnEdit.addEventListener('click', enterEditMode);

        btnDelete.addEventListener('click', function () {
            if (selectedId === null) { alert('Select a book first.'); return; }
            // a new book that was never saved is not in the database, so Delete just discards it
            var picked = allBooks.find(function (b) { return b.id === selectedId; });
            if (picked && picked.isNew) { selectedId = null; closeEditor(); refresh(); return; }
            if (!confirm('Delete this book?')) return;
            var id = selectedId;
            // remove it from the database first; only drop it from the page once that worked
            postJSON('php/delete.php', { id: id })
                .then(function () {
                    allBooks = allBooks.filter(function (b) { return b.id !== id; });
                    selectedId = null;
                    refresh();
                })
                .catch(function (err) { alert('Could not delete the book: ' + err.message); });
        });

        // load the books from the database through the server
        loadBooks().catch(function (err) {
            showError('Could not load the books (' + err.message + '). Open this page through http://localhost so PHP can run.');
        });
    }

    return { init: init };
})();

document.addEventListener('DOMContentLoaded', Browser.init);
