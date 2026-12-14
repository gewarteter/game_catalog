const form = document.getElementById("request-form");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const categorySelect = document.getElementById("category");
const message = document.getElementById("request-message");
const API_URL = "http://127.0.0.1:3000";

async function checkUser() {
    const response = await fetch(`${API_URL}/api/auth/me`, {
        credentials: "include"
    });

    const data = await response.json();

    if (!data.user) {
        window.location.href = "./log.html";
        return false;
    }

    return true;
}

async function loadCategories() {
    try {
        const response = await fetch(`${API_URL}/api/categories`);

        if (!response.ok) {
            throw new Error("Не удалось загрузить категории");
        }

        const categories = await response.json();

        categories.forEach(category => {
            const option = document.createElement("option");
            option.value = category.id;
            option.textContent = category.name;
            categorySelect.appendChild(option);
        });

    } catch (error) {
        console.error(error);
        message.textContent = error.message;
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!title || !description) {
        message.textContent = "Заполните название и описание игры";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/requests`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                title,
                description,
                category_id: categorySelect.value || null
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Ошибка отправки");
        }

        alert("Предложение успешно отправлено!");
        window.location.href = "./my-requests.html";

    } catch (error) {
        console.error("Ошибка:", error);
        message.textContent = error.message;
    }
});

async function init() {
    const isUser = await checkUser();

    if (isUser) {
        await loadCategories();
    }
}

init();