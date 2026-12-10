const gamesList = document.getElementById("games-list");

async function loadGames() {
    try {
        const response = await fetch("http://localhost:3000/api/games");

        if (!response.ok) {
            throw new Error("Не удалось получить список игр");
        }

        const games = await response.json();

        gamesList.innerHTML = "";

        games.forEach(game => {
            const card = document.createElement("div");
            card.className = "card";

            card.style.cursor = "pointer";

            card.addEventListener("click", () => {
                window.location.href = `game.html?id=${game.id}`;
            });

            let image;

            if (game.image) {
                image = document.createElement("img");
                image.src = `../${game.image}`;
                image.alt = game.title;
            } else {
                image = document.createElement("div");
                image.className = "catalog-image-placeholder";
                image.textContent = "Изображение отсутствует";
            }

            const describe = document.createElement("div");
            describe.className = "describe";

            const title = document.createElement("h3");
            title.textContent = game.title;

            const description = document.createElement("p");
            description.textContent = game.description;

            const date = document.createElement("p");

            if (game.release_date) {
                date.textContent = new Date(
                    game.release_date
                ).toLocaleDateString("ru-RU", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                });
            }

            describe.append(title, description, date);
            card.append(image, describe);
            gamesList.append(card);
        });

    } catch (error) {
        console.error("Ошибка:", error);

        gamesList.textContent = "Не удалось загрузить игры.";
    }
}

loadGames();
