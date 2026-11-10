-- Import (keeps accents like the u-umlaut intact):  mysql -u root --default-character-set=utf8mb4 < sql/books.sql
CREATE DATABASE IF NOT EXISTS book_browser CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE book_browser;

DROP TABLE IF EXISTS books;

CREATE TABLE books (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  title    VARCHAR(255) NOT NULL,
  author   VARCHAR(255) NOT NULL,
  pages    INT          NOT NULL,
  is_read  TINYINT(1)   NOT NULL DEFAULT 0,
  genre    VARCHAR(50)  NOT NULL,
  cover    VARCHAR(255)
) DEFAULT CHARSET=utf8mb4;

-- ids 1..36 follow the order of data/books.json
INSERT INTO books (title, author, pages, is_read, genre, cover) VALUES
('Thinking, Fast and Slow', 'Daniel Kahneman', 499, 0, 'psychology', 'uploads/thinking_fast_and_slow.png'),
('Grokking Algorithms', 'Aditya Bhargava', 256, 0, 'programming', 'uploads/grokking_algorithms.png'),
('Make Your Bed', 'William H. McRaven', 144, 0, 'self-help', 'uploads/make_your_bed.png'),
('The Design of Everyday Things', 'Don Norman', 368, 0, 'design', 'uploads/the_design_of_everyday_things.png'),
('Hooked', 'Nir Eyal', 256, 0, 'business', 'uploads/hooked.png'),
('12 Rules for Life', 'Jordan B. Peterson', 448, 0, 'self-help', 'uploads/12_rules_for_life.png'),
('Surrounded by Idiots', 'Thomas Erikson', 0, 0, 'psychology', 'uploads/surrounded_by_idiots.png'),
('So Good They Can''t Ignore You', 'Cal Newport', 288, 0, 'business', 'uploads/so_good_they_cant_ignore_you.png'),
('Click', 'Ori Brafman & Rom Brafman', 0, 0, 'psychology', 'uploads/click.png'),
('How to Win Friends and Influence People', 'Dale Carnegie', 288, 0, 'self-help', 'uploads/how_to_win_friends_and_influence_people.png'),
('The Stoicism Book of Quotes', 'TODO', 0, 0, 'philosophy', 'uploads/the_stoicism_book_of_quotes.png'),
('Everything Is F*cked', 'Mark Manson', 288, 0, 'self-help', 'uploads/everything_is_fcked.png'),
('The Charisma Myth', 'Olivia Fox Cabane', 0, 0, 'psychology', 'uploads/the_charisma_myth.png'),
('Single on Purpose', 'John Kim', 0, 0, 'self-help', 'uploads/single_on_purpose.png'),
('The Way of the Superior Man', 'David Deida', 0, 0, 'self-help', 'uploads/the_way_of_the_superior_man.png'),
('The Body Keeps the Score', 'Bessel van der Kolk', 464, 0, 'psychology', 'uploads/The Body Keeps the Score.png'),
('Influence', 'Robert Cialdini', 336, 0, 'psychology', 'uploads/Influence.png'),
('Zero to One', 'Peter Thiel', 224, 0, 'business', 'uploads/Zero to One.png'),
('The Lean Startup', 'Eric Ries', 336, 0, 'business', 'uploads/The Lean Startup.png'),
('Good to Great', 'Jim Collins', 320, 0, 'business', 'uploads/Good to Great.png'),
('Never Split the Difference', 'Chris Voss', 288, 0, 'business', 'uploads/Never Split the Difference.png'),
('Clean Code', 'Robert C. Martin', 464, 0, 'programming', 'uploads/Clean Code.png'),
('The Pragmatic Programmer', 'Hunt & Thomas', 352, 0, 'programming', 'uploads/The Pragmatic Programmer.png'),
('You Don''t Know JS', 'Kyle Simpson', 278, 0, 'programming', 'uploads/You Don''t Know JS.png'),
('Structure and Interpretation of Computer Programs', 'Abelson & Sussman', 657, 0, 'programming', 'uploads/Structure and Interpretation of Computer Programs.png'),
('The Mythical Man-Month', 'Fred Brooks', 336, 0, 'programming', 'uploads/The Mythical Man-Month.png'),
('Don''t Make Me Think', 'Steve Krug', 216, 0, 'design', 'uploads/Don''t Make Me Think.png'),
('The Elements of Typographic Style', 'Robert Bringhurst', 382, 0, 'design', 'uploads/The Elements of Typographic Style.png'),
('Thinking with Type', 'Ellen Lupton', 240, 0, 'design', 'uploads/Thinking with Type.png'),
('Steal Like an Artist', 'Austin Kleon', 160, 0, 'design', 'uploads/Steal Like an Artist.png'),
('Grid Systems in Graphic Design', 'Josef Müller-Brockmann', 176, 0, 'design', 'uploads/Grid Systems in Graphic Design.png'),
('Meditations', 'Marcus Aurelius', 256, 0, 'philosophy', 'uploads/Meditations.png'),
('The Republic', 'Plato', 448, 0, 'philosophy', 'uploads/The Republic.png'),
('Man''s Search for Meaning', 'Viktor Frankl', 165, 0, 'philosophy', 'uploads/Man''s Search for Meaning.png'),
('Beyond Good and Evil', 'Friedrich Nietzsche', 240, 0, 'philosophy', 'uploads/Beyond Good and Evil.png'),
('The Tao Te Ching', 'Lao Tzu', 160, 0, 'philosophy', 'uploads/The Tao Te Ching.png');
