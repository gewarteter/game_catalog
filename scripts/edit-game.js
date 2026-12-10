const editGameForm = document.getElementById("edit-game-form");
const categorySelect = document.getElementById("category");
const formMessage = document.getElementById("form-message");
const params = new URLSearchParams(window.location.search);
const gameId = params.get("id");

async function loadCategories() {
    const response = await fetch("http://localhost:3000/api/categories");

    if (!response.ok) {
        throw new Error("Не удалось загрузить категории");
    }

    const categories = await response.json();

    categories.forEach(category => {
        const option = document.createElement("option");

        option.value = category.id;
        option.textContent = category.name;

        categorySelect.append(option);
    });
}

async function loadGame() {
    try {
        if (!gameId || !/^\d+$/.test(gameId) || Number(gameId) < 1) {
            throw new Error("Некорректный ID игры");
        }

        await loadCategories();

        const response = await fetch(
            `http://localhost:3000/api/games/${gameId}`
        );

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("Игра не найдена");
            }

            throw new Error("Не удалось загрузить игру");
        }

        const game = await response.json();

        document.getElementById("title").value = game.title;
        document.getElementById("description").value = game.description;
        document.getElementById("image").value = game.image || "";

        if (game.release_date) {
            const date = new Date(game.release_date);

            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");

            document.getElementById("release-date").value =
                `${year}-${month}-${day}`;
        }

        const category = [...categorySelect.options].find(
            option => option.textContent === game.category
        );

        if (category) {
            categorySelect.value = category.value;
        }

        document.title = `Редактирование ${game.title} — Playdex`;

    } catch (error) {
        console.error("Ошибка:", error);
        formMessage.textContent = error.message;
        editGameForm.hidden = true;
    }
}

editGameForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const game = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        image: document.getElementById("image").value,
        release_date: document.getElementById("release-date").value,
        category_id: categorySelect.value
    };

    try {
        const response = await fetch(
            `http://localhost:3000/api/games/${gameId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(game)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        window.location.href = `game.html?id=${gameId}`;

    } catch (error) {
        console.error("Ошибка:", error);
        formMessage.textContent = error.message;
    }
});

loadGame();
