
const gameDetails = document.getElementById("game-details");

// Получаем ID игры из адресной строки
const params = new URLSearchParams(window.location.search);
const gameId = params.get("id");

async function loadGame() {
    try {
        if (!gameId || !/^\d+$/.test(gameId) || Number(gameId) < 1) {
            throw new Error("Некорректный ID игры");
        }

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

        gameDetails.innerHTML = `
            <div class="card">
                <img src="../${game.image}" alt="${game.title}">
                <div class="describe">
                    <h2>${game.title}</h2>
                    <p>${game.description}</p>
                    <p>Категория: ${game.category}</p>
                </div>
            </div>
        `;

        document.title = `${game.title} — Playdex`;

    } catch (error) {
        console.error("Ошибка:", error);
        gameDetails.textContent = error.message;
    }
}

loadGame();
