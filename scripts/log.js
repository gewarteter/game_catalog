const form = document.querySelector('.reg-form');
const email = document.getElementById('email');
const emailError = document.getElementById('email-error');
const password = document.getElementById('password');
const passwordError = document.getElementById('password-error');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  let valid = true;

  if (!email.value.trim()) {
    email.classList.add('is-invalid');
    email.setAttribute('aria-invalid', 'true');
    emailError.textContent = 'Введите email';
    valid = false;
  } else {
    email.classList.remove('is-invalid');
    email.setAttribute('aria-invalid', 'false');
    emailError.textContent = '';
  }

  if (password.value.length < 8) {
    password.classList.add('is-invalid');
    password.setAttribute('aria-invalid', 'true');
    passwordError.textContent = 'Пароль должен быть не короче 8 символов';
    valid = false;
  } else {
    password.classList.remove('is-invalid');
    password.setAttribute('aria-invalid', 'false');
    passwordError.textContent = '';
  }

  if (!valid) return;

  try {
      const response = await fetch("http://127.0.0.1:3000/api/auth/login", {
          method: "POST",
          headers: {
              "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({
              email: email.value.trim(),
              password: password.value
          })
      });

      const data = await response.json();

      if (!response.ok) {
          alert(data.message || "Ошибка входа");
          return;
      }

      alert("Вход выполнен успешно!");
      window.location.href = "../index.html";

  } catch (error) {
      console.error("Ошибка входа:", error);
      alert("Не удалось связаться с сервером");
  }

});