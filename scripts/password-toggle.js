document.querySelectorAll('.toggle-password').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = btn.parentElement.querySelector('input');
    if (!input) return;

    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';

    btn.setAttribute('aria-label', isPassword ? 'Скрыть пароль' : 'Показать пароль');
    btn.textContent = isPassword ? 'Х' : '👁';
  });
});