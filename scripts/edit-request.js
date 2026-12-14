const form = document.getElementById("edit-request-form");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const categorySelect = document.getElementById("category");
const message = document.getElementById("edit-request-message");
const API_URL = "http://127.0.0.1:3000";
const params = new URLSearchParams(window.location.search);
const requestId = params.get("id");

async function loadCategories() {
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
}

async function loadRequest() {
    if (!requestId || !/^\d+$/.test(requestId) || Number(requestId) < 1) {
        throw new Error("Некорректный ID предложения");
    }

    const response = await fetch(
        `${API_URL}/api/requests/${requestId}`,
        { credentials: "include" }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Не удалось загрузить предложение");
    }

    if (data.status !== "NEW") {
        throw new Error("Это предложение уже нельзя редактировать");
    }

    titleInput.value = data.title;
    descriptionInput.value = data.description;
    categorySelect.value = data.category_id || "";
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!title || !description) {
        message.textContent = "Заполните название и описание игры";
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/requests/${requestId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    title,
                    description,
                    category_id: categorySelect.value || null
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Не удалось сохранить изменения");
        }

        alert("Предложение успешно обновлено!");
        window.location.href = "./my-requests.html";

    } catch (error) {
        message.textContent = error.message;
    }
});

async function init() {
    try {
        const authResponse = await fetch(`${API_URL}/api/auth/me`, {
            credentials: "include"
        });

        const authData = await authResponse.json();

        if (!authData.user) {
            window.location.href = "./log.html";
            return;
        }

        await loadCategories();
        await loadRequest();

    } catch (error) {
        console.error(error);
        form.hidden = true;
        message.textContent = error.message;
    }
}

init();