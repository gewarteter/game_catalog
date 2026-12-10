CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS games (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    image VARCHAR(500),
    release_date DATE,
    category_id INTEGER NOT NULL,
    CONSTRAINT fk_game_category
        FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON DELETE RESTRICT
);

INSERT INTO categories (name)
VALUES
    ('Шутеры'),
    ('MOBA'),
    ('Экшен'),
    ('Выживание'),
    ('Приключения'),
    ('Интерактивное кино')
ON CONFLICT (name) DO NOTHING;

INSERT INTO games (title, description, image, release_date, category_id)
SELECT
    'Counter-Strike 2',
    'Многопользовательский шутер от первого лица',
    'assets/img/cs2.png',
    '2012-08-21',
    id
FROM categories WHERE name = 'Шутеры'
AND NOT EXISTS (SELECT 1 FROM games WHERE title = 'Counter-Strike 2');

INSERT INTO games (title, description, image, release_date, category_id)
SELECT
    'Dota 2',
    'MOBA, тактика, командная',
    'assets/img/dota2.png',
    '2013-07-09',
    id
FROM categories WHERE name = 'MOBA'
AND NOT EXISTS (SELECT 1 FROM games WHERE title = 'Dota 2');

INSERT INTO games (title, description, image, release_date, category_id)
SELECT
    'The First Descendant',
    'Лутер-шутер от третьего лица, экшен, MMO',
    'assets/img/tfd.png',
    '2024-06-30',
    id
FROM categories WHERE name = 'Экшен'
AND NOT EXISTS (SELECT 1 FROM games WHERE title = 'The First Descendant');

INSERT INTO games (title, description, image, release_date, category_id)
SELECT
    'Rust',
    'Симулятор выживания, песочница, экшен, MMO',
    'assets/img/rust.png',
    '2018-02-08',
    id
FROM categories WHERE name = 'Выживание'
AND NOT EXISTS (SELECT 1 FROM games WHERE title = 'Rust');

INSERT INTO games (title, description, image, release_date, category_id)
SELECT
    'Peak',
    'Кооперативный симулятор альпинизма, выживание',
    'assets/img/peak.png',
    '2025-06-16',
    id
FROM categories WHERE name = 'Приключения'
AND NOT EXISTS (SELECT 1 FROM games WHERE title = 'Peak');

INSERT INTO games (title, description, image, release_date, category_id)
SELECT
    'Detroit',
    'Интерактивное кино, экшен, решения с последствиями',
    'assets/img/detroit.png',
    '2018-06-18',
    id
FROM categories WHERE name = 'Интерактивное кино'
AND NOT EXISTS (SELECT 1 FROM games WHERE title = 'Detroit');


CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'USER'
        CHECK (role IN ('USER', 'ADMIN')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS game_requests (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category_id INTEGER,
    status VARCHAR(20) NOT NULL DEFAULT 'NEW'
        CHECK (status IN (
            'NEW',
            'IN_PROGRESS',
            'APPROVED',
            'REJECTED'
        )),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_request_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_request_category
        FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON DELETE SET NULL
);
