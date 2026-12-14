const requestsList = document.getElementById("requests-list");
const API_URL = "http://127.0.0.1:3000";
const statusNames = {
    NEW: "На рассмотрении",
    IN_PROGRESS: "В обработке",
    APPROVED: "Одобрено",
    REJECTED: "Отклонено"
};

async function loadRequests() {
    try {
        const response = await fetch(`${API_URL}/api/requests/my`, {
            credentials: "include"
        });

        if (response.status === 401) {
            window.location.href = "./log.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Не удалось загрузить предложения");
        }

        const requests = await response.json();

        requestsList.innerHTML = "";

        if (requests.length === 0) {
            requestsList.textContent = "У вас пока нет предложений.";
            return;
        }

        
        requests.forEach(request => {
            const card = document.createElement("div");
            card.className = "request-card";

            const title = document.createElement("h3");
            title.textContent = request.title;

            const description = document.createElement("p");
            description.textContent = request.description;

            const category = document.createElement("p");
            category.textContent = `Категория: ${request.category || "Не указана"}`;

            const status = document.createElement("p");
            status.textContent = `Статус: ${statusNames[request.status] || request.status}`;

            card.append(title, description, category, status);

            if (request.status === "NEW") {
                const actions = document.createElement("div");
                actions.className = "request-actions";

                const editButton = document.createElement("a");
                editButton.href = `./edit-request.html?id=${request.id}`;
                editButton.textContent = "Редактировать";
                editButton.className = "request-edit-btn";

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Удалить";
                deleteButton.className = "request-delete-btn";

                deleteButton.addEventListener("click", async () => {
                    if (!confirm("Вы действительно хотите удалить предложение?")) {
                        return;
                    }

                    try {
                        const response = await fetch(
                            `${API_URL}/api/requests/${request.id}`,
                            {
                                method: "DELETE",
                                credentials: "include"
                            }
                        );

                        const data = await response.json();

                        if (!response.ok) {
                            throw new Error(data.message || "Ошибка удаления");
                        }

                        alert(data.message);
                        loadRequests();

                    } catch (error) {
                        alert(error.message);
                    }
                });

                actions.append(editButton, deleteButton);
                card.appendChild(actions);
            }

            requestsList.appendChild(card);
        });


    } catch (error) {
        console.error("Ошибка загрузки предложений:", error);
        requestsList.textContent = error.message;
    }
}

loadRequests();