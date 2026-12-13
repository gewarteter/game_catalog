const gameDetails = document.getElementById("game-details");
const params = new URLSearchParams(window.location.search);
const gameId = params.get("id");

async function loadGame() {
    try {
        if (!gameId || !/^\d+$/.test(gameId) || Number(gameId) < 1) {
            throw new Error("Некорректный ID игры");
        }

        const response = await fetch(
            `http://127.0.0.1:3000/api/games/${gameId}`
        );

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("Игра не найдена");
            }

            throw new Error("Не удалось загрузить игру");
        }

        const game = await response.json();
        const authResponse = await fetch(
            "http://127.0.0.1:3000/api/auth/me",
            { credentials: "include" }
        );

        const authData = await authResponse.json();
        const isAdmin = authData.user?.role === "ADMIN";
        const releaseDate = game.release_date
            ? new Date(`${game.release_date.slice(0, 10)}T00:00:00`)
                .toLocaleDateString("ru-RU")
            : "Не указана";
        const imageHTML = game.image
            ? `<img src="../${game.image}" alt="${game.title}">`
            : `<div class="game-image-placeholder">Изображение отсутствует</div>`;
        
        gameDetails.innerHTML = `
            <div class="card">
                ${imageHTML}

                <div class="describe">
                    <h2>${game.title}</h2>
                    <p>${game.description}</p>
                    <p>Категория: ${game.category}</p>
                    <p>Дата выхода: ${releaseDate}</p>
                </div>
            </div>

            ${isAdmin ? `
                <button id="edit-game-button" type="button">
                    Редактировать
                </button>

                <button id="delete-game-button" type="button">
                    Удалить игру
                </button>
            ` : ""}
        `;

        const editButton = document.getElementById("edit-game-button");

        if (editButton) {
            editButton.addEventListener("click", () => {
                window.location.href = `edit-game.html?id=${game.id}`;
            });
        }

        const deleteButton = document.getElementById("delete-game-button");

        if (deleteButton) {
            deleteButton.addEventListener("click", async () => {
               const confirmed = confirm(`Вы действительно хотите удалить игру "${game.title}"?`);

            if (!confirmed) {
                return;
            }

            try {
                const response = await fetch(
                    `http://127.0.0.1:3000/api/games/${game.id}`,
                    {
                        method: "DELETE",
                        credentials: "include"
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message);
                }

                alert(result.message);

                window.location.href = "catalog.html";

            } catch (error) {
                console.error("Ошибка:", error);
                alert(error.message);
            }
            });
        }

       /*  document.getElementById("delete-game-button").addEventListener("click", async () => {
            const confirmed = confirm(`Вы действительно хотите удалить игру "${game.title}"?`);

            if (!confirmed) {
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:3000/api/games/${game.id}`,
                    {
                        method: "DELETE"
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message);
                }

                alert(result.message);

                window.location.href = "catalog.html";

            } catch (error) {
                console.error("Ошибка:", error);
                alert(error.message);
            }
        }); */

        document.title = `${game.title} — Playdex`;

    } catch (error) {
        console.error("Ошибка:", error);
        gameDetails.textContent = error.message;
    }
}

loadGame();