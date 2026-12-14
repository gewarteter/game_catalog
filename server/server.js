require("dotenv").config();
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const pool = require("./connection");
const app = express();
const PORT = 3000;

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

app.use(cors({
    origin: "http://127.0.0.1:5500",
    credentials: true
}));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24
    }
}));

function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Необходимо войти в аккаунт"
        });
    }

    next();
}

function requireAdmin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Необходимо войти в аккаунт"
        });
    }

    if (req.session.user.role !== "ADMIN") {
        return res.status(403).json({
            message: "Доступ разрешён только администратору"
        });
    }

    next();
}

app.get("/api/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT COUNT(*) FROM games");

        res.json({
            message: "Подключение к базе данных успешно!",
            gamesCount: Number(result.rows[0].count)
        });
    } catch (error) {
        console.error("Ошибка базы данных:", error.message);
        res.status(500).json({
            message: "Ошибка при обращении к базе данных"
        });
    }
});

app.get("/", (req, res) => {
    res.send("Game Catalog API is running!");
});

app.get("/api/games", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                games.id,
                games.title,
                games.description,
                games.image,
                games.release_date,
                categories.name AS category
            FROM games
            JOIN categories
                ON games.category_id = categories.id
            ORDER BY games.id
        `);

        res.json(result.rows);

    } catch (error) {
        console.error("Ошибка получения игр:", error.message);
        res.status(500).json({
            message: "Не удалось получить список игр"
        });
    }
});

app.get("/api/games/:id", async (req, res) => {
    const { id } = req.params;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
        return res.status(400).json({
            message: "Некорректный ID игры"
        });
    }

    try {
        const result = await pool.query(`
            SELECT
                games.id,
                games.title,
                games.description,
                games.image,
                games.release_date,
                categories.name AS category
            FROM games
            JOIN categories
                ON games.category_id = categories.id
            WHERE games.id = $1
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Игра не найдена"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error("Ошибка получения игры:", error.message);

        res.status(500).json({
            message: "Не удалось получить игру"
        });
    }
});

app.get("/api/categories", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM categories ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Ошибка получения категорий:", error.message);

        res.status(500).json({
            message: "Не удалось получить категории"
        });
    }
});

function isValidDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const [year, month, day] = date.split("-").map(Number);

    const parsedDate = new Date(Date.UTC(year, month - 1, day));

    return (
        parsedDate.getUTCFullYear() === year &&
        parsedDate.getUTCMonth() === month - 1 &&
        parsedDate.getUTCDate() === day
    );
}

app.post("/api/games", requireAdmin, async (req, res) => {
    const { title, description, image, release_date, category_id } = req.body;
    if (!title || !title.trim() || !description || !description.trim() || !category_id) {
        return res.status(400).json({
            message: "Заполните все обязательные поля"
        });
    }

    if (title.trim().length > 150) {
        return res.status(400).json({
            message: "Название не должно превышать 150 символов"
        });
    }

    if (!/^\d+$/.test(String(category_id)) || Number(category_id) < 1) {
        return res.status(400).json({
            message: "Некорректная категория"
        });
    }

    if (release_date && !isValidDate(release_date)) {
    return res.status(400).json({
        message: "Укажите существующую дату"
    });
    }

    try {
        const result = await pool.query(`
            INSERT INTO games
                (title, description, image, release_date, category_id)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [
            title.trim(),
            description.trim(),
            image || null,
            release_date || null,
            Number(category_id)
        ]);

        res.status(201).json({
            message: "Игра успешно добавлена!",
            game: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23503") {
            return res.status(400).json({
                message: "Выбранная категория не существует"
            });
        }

        console.error("Ошибка добавления игры:", error.message);

        res.status(500).json({
            message: "Не удалось добавить игру"
        });
    }
});

app.put("/api/games/:id", requireAdmin, async (req, res) => {
    const { id } = req.params;
    const { title, description, image, release_date, category_id } = req.body;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
        return res.status(400).json({
            message: "Некорректный ID игры"
        });
    }

    if (!title || !title.trim() || !description || !description.trim() || !category_id) {
        return res.status(400).json({
            message: "Заполните все обязательные поля"
        });
    }

    if (title.trim().length > 150) {
        return res.status(400).json({
            message: "Название не должно превышать 150 символов"
        });
    }

    if (!/^\d+$/.test(String(category_id)) || Number(category_id) < 1) {
        return res.status(400).json({
            message: "Некорректная категория"
        });
    }

    if (release_date && !isValidDate(release_date)) {
    return res.status(400).json({
        message: "Укажите существующую дату"
    });
    }

    try {
        const result = await pool.query(`
            UPDATE games
            SET
                title = $1,
                description = $2,
                image = $3,
                release_date = $4,
                category_id = $5
            WHERE id = $6
            RETURNING *
        `, [
            title.trim(),
            description.trim(),
            image || null,
            release_date || null,
            Number(category_id),
            Number(id)
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Игра не найдена"
            });
        }

        res.json({
            message: "Игра успешно обновлена!",
            game: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23503") {
            return res.status(400).json({
                message: "Выбранная категория не существует"
            });
        }

        console.error("Ошибка редактирования игры:", error.message);

        res.status(500).json({
            message: "Не удалось обновить игру"
        });
    }
});

app.delete("/api/games/:id", requireAdmin, async (req, res) => {
    const { id } = req.params;

    if (!/^\d+$/.test(id) || Number(id) < 1) {
        return res.status(400).json({
            message: "Некорректный ID игры"
        });
    }

    try {
        const result = await pool.query(
            "DELETE FROM games WHERE id = $1 RETURNING *",
            [Number(id)]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Игра не найдена"
            });
        }

        res.json({
            message: "Игра успешно удалена!",
            game: result.rows[0]
        });

    } catch (error) {
        console.error("Ошибка удаления игры:", error.message);

        res.status(500).json({
            message: "Не удалось удалить игру"
        });
    }
});

app.post("/api/requests", requireAuth, async (req, res) => {
    const { title, description, category_id } = req.body;

    if (
        typeof title !== "string" ||
        typeof description !== "string" ||
        !title.trim() ||
        !description.trim()
    ) {
        return res.status(400).json({
            message: "Заполните название и описание игры"
        });
    }

    if (title.trim().length > 150) {
        return res.status(400).json({
            message: "Название не должно превышать 150 символов"
        });
    }

    if (
        category_id !== null &&
        category_id !== undefined &&
        category_id !== "" &&
        (!/^\d+$/.test(String(category_id)) || Number(category_id) < 1)
    ) {
        return res.status(400).json({
            message: "Некорректная категория"
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO game_requests
                (user_id, title, description, category_id)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                req.session.user.id,
                title.trim(),
                description.trim(),
                category_id ? Number(category_id) : null
            ]
        );

        res.status(201).json({
            message: "Предложение игры успешно отправлено!",
            request: result.rows[0]
        });

    } catch (error) {
        console.error("Ошибка создания предложения:", error.message);

        res.status(500).json({
            message: "Не удалось отправить предложение"
        });
    }
});

app.get("/api/requests/my", requireAuth, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                game_requests.id,
                game_requests.title,
                game_requests.description,
                game_requests.status,
                game_requests.created_at,
                categories.name AS category
             FROM game_requests
             LEFT JOIN categories
                ON game_requests.category_id = categories.id
             WHERE game_requests.user_id = $1
             ORDER BY game_requests.created_at DESC`,
            [req.session.user.id]
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Ошибка получения предложений:", error.message);

        res.status(500).json({
            message: "Не удалось получить предложения"
        });
    }
});

app.get("/api/admin/requests", requireAdmin, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                game_requests.id,
                game_requests.title,
                game_requests.description,
                game_requests.status,
                game_requests.created_at,
                categories.name AS category,
                users.full_name AS author_name,
                users.username AS author_username,
                users.email AS author_email
            FROM game_requests
            JOIN users
                ON game_requests.user_id = users.id
            LEFT JOIN categories
                ON game_requests.category_id = categories.id
            ORDER BY game_requests.created_at DESC
        `);

        res.json(result.rows);

    } catch (error) {
        console.error("Ошибка получения всех предложений:", error.message);

        res.status(500).json({
            message: "Не удалось получить предложения"
        });
    }
});

app.patch("/api/admin/requests/:id/status", requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = [
        "NEW",
        "IN_PROGRESS",
        "APPROVED",
        "REJECTED"
    ];

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            message: "Некорректный ID предложения"
        });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "Некорректный статус"
        });
    }

    try {
        const result = await pool.query(
            `UPDATE game_requests
             SET status = $1
             WHERE id = $2
             RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Предложение не найдено"
            });
        }

        res.json({
            message: "Статус предложения успешно изменён!",
            request: result.rows[0]
        });

    } catch (error) {
        console.error("Ошибка изменения статуса:", error.message);

        res.status(500).json({
            message: "Не удалось изменить статус предложения"
        });
    }
});

app.get("/api/requests/:id", requireAuth, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            message: "Некорректный ID предложения"
        });
    }

    try {
        const result = await pool.query(
            `SELECT
                game_requests.id,
                game_requests.title,
                game_requests.description,
                game_requests.category_id,
                game_requests.status,
                categories.name AS category
             FROM game_requests
             LEFT JOIN categories
                ON game_requests.category_id = categories.id
             WHERE game_requests.id = $1
               AND game_requests.user_id = $2`,
            [id, req.session.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Предложение не найдено"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error("Ошибка получения предложения:", error.message);

        res.status(500).json({
            message: "Не удалось получить предложение"
        });
    }
});

app.put("/api/requests/:id", requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const { title, description, category_id } = req.body;

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            message: "Некорректный ID предложения"
        });
    }

    if (
        typeof title !== "string" ||
        typeof description !== "string" ||
        !title.trim() ||
        !description.trim()
    ) {
        return res.status(400).json({
            message: "Заполните название и описание игры"
        });
    }

    if (title.trim().length > 150) {
        return res.status(400).json({
            message: "Название не должно превышать 150 символов"
        });
    }

    if (
        category_id !== null &&
        category_id !== undefined &&
        category_id !== "" &&
        (!/^\d+$/.test(String(category_id)) || Number(category_id) < 1)
    ) {
        return res.status(400).json({
            message: "Некорректная категория"
        });
    }

    try {
        const result = await pool.query(
            `UPDATE game_requests
             SET title = $1,
                 description = $2,
                 category_id = $3
             WHERE id = $4
               AND user_id = $5
               AND status = 'NEW'
             RETURNING *`,
            [
                title.trim(),
                description.trim(),
                category_id ? Number(category_id) : null,
                id,
                req.session.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Предложение не найдено или его уже нельзя редактировать"
            });
        }

        res.json({
            message: "Предложение успешно обновлено!",
            request: result.rows[0]
        });

    } catch (error) {
        console.error("Ошибка редактирования предложения:", error.message);

        res.status(500).json({
            message: "Не удалось обновить предложение"
        });
    }
});

app.delete("/api/requests/:id", requireAuth, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            message: "Некорректный ID предложения"
        });
    }

    try {
        const result = await pool.query(
            `DELETE FROM game_requests
             WHERE id = $1
               AND user_id = $2
               AND status = 'NEW'
             RETURNING id`,
            [id, req.session.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Предложение не найдено или его уже нельзя удалить"
            });
        }

        res.json({
            message: "Предложение успешно удалено!"
        });

    } catch (error) {
        console.error("Ошибка удаления предложения:", error.message);

        res.status(500).json({
            message: "Не удалось удалить предложение"
        });
    }
});

app.post("/api/auth/register", async (req, res) => {
    const { full_name, username, email, password } = req.body;

    if (
        typeof full_name !== "string" ||
        typeof username !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !full_name.trim() ||
        !username.trim() ||
        !email.trim() ||
        !password
    ) {
        return res.status(400).json({
            message: "Заполните все обязательные поля"
        });
    }

    const cleanName = full_name.trim();
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length > 150 || cleanUsername.length > 50) {
        return res.status(400).json({
            message: "Слишком длинное имя или username"
        });
    }

    if (!isValidEmail(cleanEmail)) {
        return res.status(400).json({
            message: "Некорректный email"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Пароль должен содержать минимум 8 символов"
        });
    }

    try {
        const existingUser = await pool.query(
            `SELECT id FROM users
             WHERE username = $1 OR email = $2`,
            [cleanUsername, cleanEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Такой username или email уже используется"
            });
        }

        const bcrypt = require("bcrypt");
        const passwordHash = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users
                (full_name, username, email, password_hash)
             VALUES ($1, $2, $3, $4)
             RETURNING id, full_name, username, email, role`,
            [cleanName, cleanUsername, cleanEmail, passwordHash]
        );

        const user = result.rows[0];

        await new Promise((resolve, reject) => {
            req.session.regenerate(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        req.session.user = user;

        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        res.status(201).json({
            message: "Регистрация прошла успешно!",
            user
        });

    } catch (error) {
        console.error("Ошибка регистрации:", error.message);

        res.status(500).json({
            message: "Не удалось зарегистрировать пользователя"
        });
    }
});

app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password
    ) {
        return res.status(400).json({
            message: "Введите email и пароль"
        });
    }

    try {
        const cleanEmail = email.trim().toLowerCase();
        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [cleanEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Неверный email или пароль"
            });
        }

        const user = result.rows[0];
        const bcrypt = require("bcrypt");
        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Неверный email или пароль"
            });
        }

        await new Promise((resolve, reject) => {
            req.session.regenerate(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        req.session.user = {
            id: user.id,
            full_name: user.full_name,
            username: user.username,
            email: user.email,
            role: user.role
        };

        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        res.json({
            message: "Вход выполнен успешно!",
            user: req.session.user
        });

    } catch (error) {
        console.error("Ошибка входа:", error.message);

        res.status(500).json({
            message: "Не удалось выполнить вход"
        });
    }
});

app.get("/api/auth/me", (req, res) => {
    res.json({
        user: req.session.user || null
    });
});

app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Не удалось выйти из аккаунта"
            });
        }

        res.clearCookie("connect.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: false
        });

        res.json({
            message: "Вы вышли из аккаунта"
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
