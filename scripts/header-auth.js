const guestLinks = document.querySelectorAll(".auth-guest");
const userLinks = document.querySelectorAll(".auth-user");
const userName = document.getElementById("header-user");
const adminElements = document.querySelectorAll(".admin-only");
const userOnlyElements = document.querySelectorAll(".user-only");

async function updateHeader() {
    try {
        const response = await fetch("http://127.0.0.1:3000/api/auth/me", {
            credentials: "include"
        });

        const data = await response.json();
        const isLoggedIn = Boolean(data.user);
        const isAdmin = isLoggedIn && data.user.role === "ADMIN";
        const isRegularUser = isLoggedIn && data.user.role === "USER";

        userOnlyElements.forEach(element => {
            element.hidden = !isRegularUser;
        });

        adminElements.forEach(element => {
            element.hidden = !isAdmin;
        });

        guestLinks.forEach(link => {
            link.hidden = isLoggedIn;
        });

        userLinks.forEach(link => {
            link.hidden = !isLoggedIn;
        });

        if (isLoggedIn && userName) {
            userName.textContent = data.user.username;
        }

    } catch (error) {
        console.error("Ошибка проверки авторизации:", error);
    }
}

async function logout() {
    try {
        const response = await fetch("http://127.0.0.1:3000/api/auth/logout", {
            method: "POST",
            credentials: "include"
        });

        if (!response.ok) {
            alert("Не удалось выйти из аккаунта");
            return;
        }

        window.location.reload();

    } catch (error) {
        console.error("Ошибка выхода:", error);
        alert("Не удалось связаться с сервером");
    }
}

document.getElementById("logout-btn")?.addEventListener("click", event => {
    event.preventDefault();
    logout();
});

document.getElementById("mobile-logout-btn")?.addEventListener("click", event => {
    event.preventDefault();
    logout();
});

updateHeader();