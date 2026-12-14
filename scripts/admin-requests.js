const requestsList = document.getElementById("admin-requests-list");

async function loadAdminRequests() {
    try {
        const response = await fetch(
            "http://127.0.0.1:3000/api/admin/requests",
            {
                credentials: "include"
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            requestsList.innerHTML = "<p>Необходимо войти в аккаунт.</p>";
            return;
        }

        if (response.status === 403) {
            requestsList.innerHTML = "<p>Доступ разрешён только администратору.</p>";
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Ошибка загрузки предложений");
        }

        if (data.length === 0) {
            requestsList.innerHTML = "<p>Пока нет предложений от пользователей.</p>";
            return;
        }

        requestsList.innerHTML = "";

        data.forEach(request => {
            const card = document.createElement("div");
            card.className = "request-card";

            card.innerHTML = `
                <h3>${request.title}</h3>
                <p>${request.description}</p>
                <p>Категория: ${request.category || "Не указана"}</p>
                <p>Автор: ${request.author_name}</p>
                <p>Username: ${request.author_username}</p>
                <p>Email: ${request.author_email}</p>
                <label for="status-${request.id}">Статус:</label>

                <select id="status-${request.id}" class="request-status">
                    <option value="NEW" ${request.status === "NEW" ? "selected" : ""}>
                        Новое
                    </option>

                    <option value="IN_PROGRESS" ${request.status === "IN_PROGRESS" ? "selected" : ""}>
                        На рассмотрении
                    </option>

                    <option value="APPROVED" ${request.status === "APPROVED" ? "selected" : ""}>
                        Одобрено
                    </option>

                    <option value="REJECTED" ${request.status === "REJECTED" ? "selected" : ""}>
                        Отклонено
                    </option>
                </select>

                <button class="save-status-btn" data-id="${request.id}">
                    Сохранить статус
                </button>
            `;

            requestsList.appendChild(card);
        });

        document.querySelectorAll(".save-status-btn").forEach(button => {
        button.addEventListener("click", async () => {
            const id = button.dataset.id;
            const status = document.getElementById(`status-${id}`).value;

            try {
                const response = await fetch(
                    `http://127.0.0.1:3000/api/admin/requests/${id}/status`,
                    {
                        method: "PATCH",
                        credentials: "include",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ status })
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    alert(result.message || "Не удалось изменить статус");
                    return;
                }

                alert("Статус успешно изменён!");

            } catch (error) {
                console.error("Ошибка изменения статуса:", error);
                alert("Не удалось связаться с сервером");
            }
        });
    });

    } catch (error) {
        console.error("Ошибка:", error);
        requestsList.innerHTML = "<p>Не удалось загрузить предложения.</p>";
    }
}

loadAdminRequests();