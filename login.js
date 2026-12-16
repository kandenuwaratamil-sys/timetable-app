// ============================================================================
// ADMIN LOGIN — Timetable Management System
// ============================================================================
// Change the credentials below. (These are client-side; for a public school site
// you may want to add stronger server-side authentication later.)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

const form = document.getElementById('login-form');
const errorEl = document.getElementById('error-msg');
const successOverlay = document.getElementById('successOverlay');

function showError() {
    errorEl.classList.add('show');
    setTimeout(() => errorEl.classList.remove('show'), 3500);
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        if (document.getElementById('remember').checked) {
            localStorage.setItem('timetable_admin_user', username);
        } else {
            localStorage.removeItem('timetable_admin_user');
        }
        sessionStorage.setItem('timetable_admin', '1');
        successOverlay.classList.add('show');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 900);
    } else {
        showError();
        document.getElementById('password').value = '';
        document.getElementById('password').focus();
    }
});

// Password show/hide toggle
const eyeBtn = document.querySelector('.eye-btn');
const passInput = document.getElementById('password');
if (eyeBtn && passInput) {
    let showing = false;
    eyeBtn.addEventListener('click', () => {
        showing = !showing;
        passInput.type = showing ? 'text' : 'password';
        eyeBtn.textContent = showing ? '&#128310;' : '&#128065;&#8205;&#128475;';
    });
}

// Prefill remembered username
const remembered = localStorage.getItem('timetable_admin_user');
if (remembered) {
    document.getElementById('username').value = remembered;
}
