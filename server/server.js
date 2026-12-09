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

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
