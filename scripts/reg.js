const form = document.querySelector('.reg-form');
const name = document.getElementById('name');
const nameError = document.getElementById('name-error');
const email = document.getElementById('email');
const emailError = document.getElementById('email-error');
const username = document.getElementById('username');
const usernameError = document.getElementById('username-error');
const password = document.getElementById('password');
const passwordError = document.getElementById('password-error');
const passwordConfirm = document.getElementById('password-confirm');
const passwordConfirmError = document.getElementById('password-confirm-error');

function setError(input, errorEl, message) {
  input.classList.add('is-invalid');
  input.setAttribute('aria-invalid', 'true');
  errorEl.textContent = message;
}

function clearError(input, errorEl) {
  input.classList.remove('is-invalid');
  input.setAttribute('aria-invalid', 'false');
  errorEl.textContent = '';
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  let valid = true;

  const nameValue = name.value.trim();
  if (!nameValue) {
    setError(name, nameError, 'Введите ФИО');
    valid = false;
  } else if (nameValue.length < 2) {
    setError(name, nameError, 'Слишком короткое имя');
    valid = false;
  } else {
    clearError(name, nameError);
  }

  const emailValue = email.value.trim();
  if (!emailValue) {
    setError(email, emailError, 'Введите email');
    valid = false;
  } else if (!isValidEmail(emailValue)) {
    setError(email, emailError, 'Некорректный email');
    valid = false;
  } else {
    clearError(email, emailError);
  }

  const usernameValue = username.value.trim();
  if (!usernameValue) {
    setError(username, usernameError, 'Введите логин');
    valid = false;
  } else if (/\s/.test(usernameValue)) {
    setError(username, usernameError, 'Логин не должен содержать пробелы');
    valid = false;
  } else if (usernameValue.length < 3) {
    setError(username, usernameError, 'Логин должен быть не короче 3 символов');
    valid = false;
  } else {
    clearError(username, usernameError);
  }

  const passwordValue = password.value;
  if (!passwordValue) {
    setError(password, passwordError, 'Введите пароль');
    valid = false;
  } else if (passwordValue.length < 8) {
    setError(password, passwordError, 'Пароль должен быть не короче 8 символов');
    valid = false;
  } else if (!/\S/.test(passwordValue)) {
    setError(password, passwordError, 'Пароль не может состоять из одних пробелов');
    valid = false;
  } else {
    clearError(password, passwordError);
  }

  const confirmValue = passwordConfirm.value;
  if (!confirmValue) {
    setError(passwordConfirm, passwordConfirmError, 'Повторите пароль');
    valid = false;
  } else if (confirmValue !== passwordValue) {
    setError(passwordConfirm, passwordConfirmError, 'Пароли не совпадают');
    valid = false;
  } else {
    clearError(passwordConfirm, passwordConfirmError);
  }

  if (!valid) return;

  try {
  const response = await fetch("http://127.0.0.1:3000/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify({
      full_name: nameValue,
      username: usernameValue,
      email: emailValue,
      password: passwordValue
    })
  });

  const data = await response.json();

  if (!response.ok) {
    alert(data.message || "Ошибка регистрации");
    return;
  }

  alert("Регистрация прошла успешно!");
  window.location.href = "../index.html";

  } catch (error) {
  console.error("Ошибка регистрации:", error);
  alert("Не удалось связаться с сервером");
  }
});