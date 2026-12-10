const categorySelect = document.getElementById("category");
const addGameForm = document.getElementById("add-game-form");
const formMessage = document.getElementById("form-message");

async function loadCategories() {
    try {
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

    } catch (error) {
        console.error("Ошибка:", error);
        formMessage.textContent = error.message;
    }
}

addGameForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const game = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        image: document.getElementById("image").value,
        release_date: document.getElementById("release-date").value,
        category_id: categorySelect.value
    };

    try {
        const response = await fetch("http://localhost:3000/api/games", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(game)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        formMessage.textContent = result.message;
        addGameForm.reset();

    } catch (error) {
        console.error("Ошибка:", error);
        formMessage.textContent = error.message;
    }
});

loadCategories();