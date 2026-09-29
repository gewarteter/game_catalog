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

// вспомогательные функции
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

// простая проверка email
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  let valid = true;

  // ФИО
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

  // Email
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

  // Логин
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

  // Пароль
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

  // Повтор пароля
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

  console.log('Форма валидна, можно отправлять');
  // позже: fetch('/api/register', { method: 'POST', body: new FormData(form) })
});