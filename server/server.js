const express = require("express");
const cors = require("cors");
const pool = require("./connection");
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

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

app.post("/api/games", async (req, res) => {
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

app.put("/api/games/:id", async (req, res) => {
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

app.delete("/api/games/:id", async (req, res) => {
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

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
